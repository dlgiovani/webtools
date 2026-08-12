<script lang="ts">
	import Slider from '$lib/components/Slider.svelte';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import {
		DEFAULT_SETTINGS,
		encodeWav,
		formatTime,
		peaks,
		renderEdit,
		totalDuration,
		type Clip,
		type EditSettings
	} from './audio';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	let clips = $state<Clip[]>([]);
	let settings = $state<EditSettings>({ ...DEFAULT_SETTINGS });
	let problem = $state<string | null>(null);
	let busy = $state(false);
	let dragging = $state(false);

	let preview = $state<{ url: string; size: number; duration: number } | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let fileInput = $state<HTMLInputElement | null>(null);

	const duration = $derived(totalDuration(clips));

	async function addFiles(files: FileList | null | undefined) {
		const list = Array.from(files ?? []);
		if (list.length === 0) return;

		problem = null;
		busy = true;

		// One shared context: browsers cap how many can exist at once.
		const context = new AudioContext();

		try {
			const added: Clip[] = [];
			for (const file of list) {
				try {
					const buffer = await context.decodeAudioData(await file.arrayBuffer());
					added.push({ id: crypto.randomUUID(), name: file.name, buffer });
				} catch {
					problem = t('toolUi.audioUndecodable', { name: file.name });
				}
			}

			if (added.length > 0) {
				clips = [...clips, ...added];
				settings = { ...settings, start: 0, end: totalDuration(clips) };
			}
		} finally {
			await context.close();
			busy = false;
		}
	}

	function removeClip(id: string) {
		clips = clips.filter((clip) => clip.id !== id);
		settings = { ...settings, start: 0, end: totalDuration(clips) };
		releasePreview();
	}

	function move(index: number, delta: number) {
		const next = index + delta;
		if (next < 0 || next >= clips.length) return;
		const reordered = [...clips];
		[reordered[index], reordered[next]] = [reordered[next], reordered[index]];
		clips = reordered;
		releasePreview();
	}

	function releasePreview() {
		if (preview) URL.revokeObjectURL(preview.url);
		preview = null;
	}

	async function render() {
		if (clips.length === 0) return;
		busy = true;
		problem = null;

		try {
			const buffer = await renderEdit(clips, $state.snapshot(settings) as EditSettings);
			const blob = encodeWav(buffer);
			releasePreview();
			preview = { url: URL.createObjectURL(blob), size: blob.size, duration: buffer.duration };
		} catch {
			problem = t('ui.error');
		} finally {
			busy = false;
		}
	}

	function save() {
		if (!preview) return;
		const link = document.createElement('a');
		link.href = preview.url;
		link.download = `${clips[0]?.name.replace(/\.[^.]+$/, '') || 'audio'}-edited.wav`;
		link.click();
	}

	/* Waveform of the joined timeline, with the kept span picked out. */
	$effect(() => {
		const canvas = canvasEl;
		if (!canvas || clips.length === 0) return;

		const ratio = window.devicePixelRatio || 1;
		const width = canvas.clientWidth;
		const height = 120;
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);

		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, width, height);

		const styles = getComputedStyle(canvas);
		const muted = styles.getPropertyValue('--text-muted').trim() || '#666';
		const accent = styles.getPropertyValue('--accent-violet').trim() || '#5334a3';

		const combined = clips[0].buffer;
		void combined;

		const columns = Math.max(1, Math.round(width));
		const source = clips.length === 1 ? clips[0].buffer : null;
		const envelope = source ? peaks(source, columns) : null;

		const startX = (settings.start / duration) * width;
		const endX = ((settings.end || duration) / duration) * width;

		if (envelope) {
			envelope.forEach((point, column) => {
				const inside = column >= startX && column <= endX;
				ctx.strokeStyle = inside ? accent : muted;
				ctx.globalAlpha = inside ? 1 : 0.35;
				ctx.beginPath();
				ctx.moveTo(column + 0.5, height / 2 - (point.max * height) / 2);
				ctx.lineTo(column + 0.5, height / 2 - (point.min * height) / 2);
				ctx.stroke();
			});
			ctx.globalAlpha = 1;
		} else {
			// Multiple clips: show their boundaries rather than a misleading single wave.
			let offset = 0;
			clips.forEach((clip, index) => {
				const from = (offset / duration) * width;
				const span = (clip.buffer.duration / duration) * width;
				ctx.fillStyle = index % 2 === 0 ? accent : muted;
				ctx.globalAlpha = 0.5;
				ctx.fillRect(from, 20, span - 1, height - 40);
				offset += clip.buffer.duration;
			});
			ctx.globalAlpha = 1;
		}
	});

	$effect(() => () => releasePreview());

	const semitoneLabel = $derived(
		settings.pitch > 0 ? `+${settings.pitch}` : String(settings.pitch)
	);
</script>

<div class="tool">
	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	<input
		bind:this={fileInput}
		class="visually-hidden"
		type="file"
		accept="audio/*"
		multiple
		tabindex={-1}
		aria-label={t('ui.chooseFiles')}
		onchange={(event) => {
			addFiles(event.currentTarget.files);
			event.currentTarget.value = '';
		}}
	/>

	{#if clips.length === 0}
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="dropzone"
			class:dragging
			ondragover={(event) => {
				event.preventDefault();
				dragging = true;
			}}
			ondragleave={() => (dragging = false)}
			ondrop={(event) => {
				event.preventDefault();
				dragging = false;
				addFiles(event.dataTransfer?.files);
			}}
		>
			<p class="prompt">{t('toolUi.audioDrop')}</p>
			<p class="hint">{t('toolUi.audioFormats')}</p>
			<button type="button" onclick={() => fileInput?.click()} disabled={busy}>
				{busy ? t('ui.working') : t('ui.chooseFiles')}
			</button>
		</div>
	{:else}
		<div class="stage">
			<canvas bind:this={canvasEl} aria-label={t('toolUi.waveformAlt')}>
				{t('toolUi.waveformAlt')}
			</canvas>
			<p class="times">
				<span>{formatTime(settings.start)}</span>
				<span>{t('toolUi.audioTotal', { time: formatTime(duration) })}</span>
				<span>{formatTime(settings.end || duration)}</span>
			</p>
		</div>

		<ul class="clips">
			{#each clips as clip, index (clip.id)}
				<li>
					<span class="name">{clip.name}</span>
					<span class="length">{formatTime(clip.buffer.duration)}</span>
					<button type="button" onclick={() => move(index, -1)} disabled={index === 0}
						aria-label={t('toolUi.audioMoveUp', { name: clip.name })}>↑</button>
					<button
						type="button"
						onclick={() => move(index, 1)}
						disabled={index === clips.length - 1}
						aria-label={t('toolUi.audioMoveDown', { name: clip.name })}>↓</button>
					<button type="button" onclick={() => removeClip(clip.id)}
						aria-label={t('editor.removeImage') + ': ' + clip.name}>×</button>
				</li>
			{/each}
		</ul>

		<div class="controls">
			<Slider
				label={t('toolUi.audioStart')}
				value={settings.start}
				min={0}
				max={Math.max(0.1, duration)}
				step={0.05}
				display={formatTime(settings.start)}
				oninput={(v) => (settings.start = Math.min(v, settings.end || duration))}
			/>
			<Slider
				label={t('toolUi.audioEnd')}
				value={settings.end || duration}
				min={0}
				max={Math.max(0.1, duration)}
				step={0.05}
				display={formatTime(settings.end || duration)}
				oninput={(v) => (settings.end = Math.max(v, settings.start))}
			/>
			<Slider
				label={t('toolUi.audioSpeed')}
				value={settings.speed}
				min={0.25}
				max={4}
				step={0.05}
				display={`${settings.speed.toFixed(2)}×`}
				oninput={(v) => (settings.speed = v)}
			/>
			<Slider
				label={t('toolUi.audioPitch')}
				value={settings.pitch}
				min={-12}
				max={12}
				step={1}
				display={t('toolUi.semitones', { value: semitoneLabel })}
				oninput={(v) => (settings.pitch = v)}
			/>
			<Slider
				label={t('toolUi.audioFadeIn')}
				value={settings.fadeIn}
				min={0}
				max={10}
				step={0.1}
				display={`${settings.fadeIn.toFixed(1)} s`}
				oninput={(v) => (settings.fadeIn = v)}
			/>
			<Slider
				label={t('toolUi.audioFadeOut')}
				value={settings.fadeOut}
				min={0}
				max={10}
				step={0.1}
				display={`${settings.fadeOut.toFixed(1)} s`}
				oninput={(v) => (settings.fadeOut = v)}
			/>

			<label class="check">
				<input type="checkbox" bind:checked={settings.normalise} />
				{t('toolUi.audioNormalise')}
			</label>
		</div>

		<div class="actions">
			<button type="button" onclick={() => fileInput?.click()}>{t('toolUi.audioAdd')}</button>
			<button type="button" onclick={() => (settings = { ...DEFAULT_SETTINGS, end: duration })}>
				{t('ui.reset')}
			</button>
			<button type="button" class="primary" onclick={render} disabled={busy}>
				{busy ? t('ui.working') : t('toolUi.audioRender')}
			</button>
		</div>

		{#if preview}
			<div class="result">
				<!-- svelte-ignore a11y_media_has_caption -->
				<audio src={preview.url} controls></audio>
				<p class="note">
					{formatTime(preview.duration)} · {formatBytes(preview.size, BCP47[locale])} · WAV
				</p>
				<button type="button" class="primary" onclick={save}>{t('ui.download')}</button>
			</div>
			<p class="hint">{t('toolUi.audioWavOnly')}</p>
		{/if}
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.dropzone {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: calc(var(--unit) * 3);
		padding: calc(var(--unit) * 14) calc(var(--unit) * 4);
		background: var(--surface);
		border: 2px dashed var(--rule);
		text-align: center;
	}

	.dropzone.dragging {
		border-color: var(--accent-violet);
		background: var(--surface-2);
	}

	.prompt {
		margin: 0;
		font-size: var(--step-head);
		font-weight: 300;
	}

	.hint {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 46rem;
	}

	.stage {
		background: var(--surface);
		padding: var(--gutter);
	}

	canvas {
		display: block;
		width: 100%;
		height: 120px;
	}

	.times {
		display: flex;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
		margin: calc(var(--unit) * 2) 0 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.clips {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.clips li {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		background: var(--surface);
		padding: calc(var(--unit) * 2) calc(var(--unit) * 3);
		font-size: var(--step-small);
	}

	.name {
		flex: 1;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.length {
		font-family: var(--font-mono);
		color: var(--text-muted);
	}

	.controls {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: calc(var(--unit) * 4);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.check {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		/* 24px minimum target, including the small arrow buttons (WCAG 2.5.8). */
		min-width: 24px;
		min-height: 24px;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		border-color: var(--text);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	button.primary {
		background: var(--accent-violet);
		color: var(--on-accent);
		border-color: var(--accent-violet);
	}

	.result {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gutter);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.result audio {
		width: min(100%, 26rem);
	}

	.note {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}
</style>
