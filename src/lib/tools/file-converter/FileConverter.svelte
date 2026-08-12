<script lang="ts">
	import Slider from '$lib/components/Slider.svelte';
	import { createZip, uniqueNames, type ZipEntry } from '$lib/files/zip';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import {
		convertFile,
		engineIsLoaded,
		formatById,
		formatsFor,
		isolationReady,
		kindOf,
		loadEngine,
		type ConvertOptions,
		type MediaKind,
		type TargetFormat
	} from './convert';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	interface Item {
		id: string;
		file: File;
		kind: MediaKind;
		status: 'waiting' | 'working' | 'done' | 'failed';
		progress: number;
		result?: { blob: Blob; name: string; engine: 'canvas' | 'ffmpeg' };
		reason?: string;
	}

	let items = $state<Item[]>([]);
	let targetId = $state('jpeg');
	let dragging = $state(false);
	let busy = $state(false);
	let problem = $state<string | null>(null);
	let engineStage = $state<'idle' | 'downloading' | 'starting' | 'ready'>(
		engineIsLoaded() ? 'ready' : 'idle'
	);

	let options = $state<ConvertOptions>({
		quality: 0.85,
		audioBitrate: 192,
		maxDimension: 0,
		audioOnly: false
	});

	let fileInput = $state<HTMLInputElement | null>(null);

	const isolated = isolationReady();

	/** The dominant kind in the queue drives which target formats are on offer. */
	const dominantKind = $derived.by<MediaKind>(() => {
		if (items.length === 0) return 'unknown';
		const kinds = new Set(items.map((item) => item.kind));
		if (kinds.size === 1) return items[0].kind;
		if (kinds.has('video')) return 'video';
		if (kinds.has('audio')) return 'audio';
		return 'image';
	});

	const available = $derived(formatsFor(dominantKind));
	const target = $derived<TargetFormat>(formatById(targetId) ?? available[0]);

	/* Keep the chosen target valid when the queue's kind changes under it. */
	$effect(() => {
		if (available.length > 0 && !available.some((format) => format.id === targetId)) {
			targetId = available[0].id;
		}
	});

	/** Whether anything queued will actually need the 31MB core. */
	const needsEngine = $derived(
		items.some((item) => item.kind !== 'image') ||
			!target.canvasCapable ||
			options.maxDimension > 0
	);

	function addFiles(list: FileList | null | undefined) {
		const files = Array.from(list ?? []);
		if (files.length === 0) return;

		problem = null;
		items = [
			...items,
			...files.map((file) => ({
				id: crypto.randomUUID(),
				file,
				kind: kindOf(file),
				status: 'waiting' as const,
				progress: 0
			}))
		];
	}

	function remove(id: string) {
		items = items.filter((item) => item.id !== id);
	}

	function clearAll() {
		items = [];
		problem = null;
	}

	async function convertAll() {
		if (items.length === 0 || busy) return;

		busy = true;
		problem = null;

		try {
			if (needsEngine && !engineIsLoaded()) {
				await loadEngine((stage) => (engineStage = stage));
			}

			for (const item of items) {
				if (item.status === 'done') continue;

				item.status = 'working';
				item.progress = 0;

				try {
					const outcome = await convertFile(item.file, target, options, (ratio) => {
						item.progress = Math.max(0, Math.min(1, ratio));
					});

					const stem = item.file.name.replace(/\.[^.]+$/, '') || 'file';
					item.result = {
						blob: outcome.blob,
						name: `${stem}.${target.extension}`,
						engine: outcome.engine
					};
					item.status = 'done';
					item.progress = 1;
				} catch (cause) {
					item.status = 'failed';
					item.reason = cause instanceof Error ? cause.message : String(cause);
				}

				await new Promise((resolve) => setTimeout(resolve, 0));
			}
		} catch {
			problem = t('toolUi.convEngineFailed');
			engineStage = 'idle';
		} finally {
			busy = false;
		}
	}

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function saveAll() {
		const done = items.filter((item) => item.result);
		const names = uniqueNames(done.map((item) => item.result!.name));
		const entries: ZipEntry[] = [];

		for (const [index, item] of done.entries()) {
			entries.push({
				name: names[index],
				data: new Uint8Array(await item.result!.blob.arrayBuffer())
			});
		}

		save(createZip(entries), 'converted.zip');
	}

	const completed = $derived(items.filter((item) => item.status === 'done'));
	const totalIn = $derived(items.reduce((sum, item) => sum + item.file.size, 0));
	const totalOut = $derived(
		completed.reduce((sum, item) => sum + (item.result?.blob.size ?? 0), 0)
	);
</script>

<div class="tool">
	{#if !isolated}
		<p class="notice warn">{t('toolUi.convNotIsolated')}</p>
	{/if}

	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	<input
		bind:this={fileInput}
		class="visually-hidden"
		type="file"
		multiple
		tabindex={-1}
		aria-label={t('ui.chooseFiles')}
		onchange={(event) => {
			addFiles(event.currentTarget.files);
			event.currentTarget.value = '';
		}}
	/>

	{#if items.length === 0}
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
			<p class="prompt">{t('toolUi.convDrop')}</p>
			<p class="hint">{t('toolUi.convFormats')}</p>
			<button type="button" onclick={() => fileInput?.click()}>{t('ui.chooseFiles')}</button>
		</div>
	{:else}
		<div class="settings">
			<fieldset>
				<legend>{t('toolUi.convTarget')}</legend>
				<div class="options">
					{#each available as format (format.id)}
						<label class="chip" class:selected={targetId === format.id}>
							<input
								type="radio"
								name="target"
								value={format.id}
								checked={targetId === format.id}
								onchange={() => (targetId = format.id)}
								class="visually-hidden"
							/>
							{format.label}
						</label>
					{/each}
				</div>
			</fieldset>

			<div class="knobs">
				{#if target.lossy}
					<Slider
						label={t('editor.quality')}
						value={Math.round(options.quality * 100)}
						min={10}
						max={100}
						display={t('editor.percent', { value: Math.round(options.quality * 100) })}
						oninput={(value) => (options.quality = value / 100)}
					/>
				{/if}

				{#if dominantKind !== 'image'}
					<Slider
						label={t('toolUi.convAudioBitrate')}
						value={options.audioBitrate}
						min={64}
						max={320}
						step={32}
						display={`${options.audioBitrate} kbps`}
						oninput={(value) => (options.audioBitrate = value)}
					/>
				{/if}

				{#if target.kind !== 'audio'}
					<Slider
						label={t('toolUi.convMaxDimension')}
						value={options.maxDimension}
						min={0}
						max={3840}
						step={160}
						display={options.maxDimension === 0
							? t('toolUi.convOriginalSize')
							: `${options.maxDimension} px`}
						oninput={(value) => (options.maxDimension = value)}
					/>
				{/if}

				{#if dominantKind === 'video' && target.kind === 'audio'}
					<p class="hint">{t('toolUi.convExtractAudio')}</p>
				{/if}
			</div>

			{#if needsEngine && engineStage !== 'ready'}
				<p class="hint engine">{t('toolUi.convEngineWeight')}</p>
			{/if}

			{#if engineStage === 'downloading' || engineStage === 'starting'}
				<p class="hint" aria-live="polite">
					{engineStage === 'downloading'
						? t('toolUi.convEngineDownloading')
						: t('toolUi.convEngineStarting')}
				</p>
			{/if}
		</div>

		<ul class="queue">
			{#each items as item (item.id)}
				<li class:failed={item.status === 'failed'}>
					<div class="meta">
						<span class="name">{item.file.name}</span>
						<span class="detail">
							{item.kind} · {formatBytes(item.file.size, BCP47[locale])}
							{#if item.result}
								→ {formatBytes(item.result.blob.size, BCP47[locale])}
								<span class="engine-tag">{item.result.engine}</span>
							{/if}
							{#if item.status === 'failed'}
								· {item.reason}
							{/if}
						</span>
						{#if item.status === 'working'}
							<progress value={item.progress} max="1"></progress>
						{/if}
					</div>

					{#if item.result}
						<button type="button" onclick={() => save(item.result!.blob, item.result!.name)}>
							{t('ui.download')}
						</button>
					{/if}
					<button
						type="button"
						onclick={() => remove(item.id)}
						aria-label="{t('editor.removeImage')}: {item.file.name}"
					>
						×
					</button>
				</li>
			{/each}
		</ul>

		<div class="actions">
			<button type="button" onclick={() => fileInput?.click()}>{t('toolUi.convAddMore')}</button>
			<button type="button" onclick={clearAll} disabled={busy}>{t('toolUi.clear')}</button>
			<button type="button" class="primary" onclick={convertAll} disabled={busy}>
				{busy ? t('ui.working') : t('toolUi.convRun', { format: target.label })}
			</button>
			{#if completed.length > 1}
				<button type="button" onclick={saveAll}>
					{t('toolUi.downloadAllZip', { count: completed.length })}
				</button>
			{/if}
		</div>

		{#if completed.length > 0}
			<p class="summary" aria-live="polite">
				{t('toolUi.convDone', { count: completed.length })} ·
				{formatBytes(totalIn, BCP47[locale])} → {formatBytes(totalOut, BCP47[locale])}
			</p>
		{/if}
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.notice {
		margin: 0;
		padding: calc(var(--unit) * 3);
		background: var(--surface);
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 52rem;
	}

	.notice.warn {
		border-left: 3px solid var(--accent-orange);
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
		max-width: 52rem;
	}

	.engine {
		border-left: 3px solid var(--accent-amber);
		padding-left: calc(var(--unit) * 3);
	}

	.settings {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 4);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
	}

	legend {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		padding: 0 0 calc(var(--unit) * 2);
	}

	.options {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.knobs {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: calc(var(--unit) * 4);
	}

	.queue {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.queue li {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 3);
		background: var(--surface);
		padding: calc(var(--unit) * 3);
	}

	.queue li.failed {
		background: color-mix(in oklab, var(--accent-crimson) 14%, transparent);
	}

	.meta {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.name {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		overflow-wrap: anywhere;
	}

	.detail {
		font-size: 0.75rem;
		color: var(--text-muted);
	}

	.engine-tag {
		border: 1px solid var(--rule);
		padding: 0 4px;
		font-size: 0.6875rem;
	}

	progress {
		width: 100%;
		height: 3px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.summary {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	button,
	.chip {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		min-width: 24px;
		min-height: 24px;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button:hover:not(:disabled),
	.chip:hover {
		border-color: var(--text);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.chip.selected {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}

	.chip:has(:focus-visible) {
		outline: 3px solid var(--focus);
		outline-offset: 2px;
	}

	button.primary {
		background: var(--accent-violet);
		color: var(--on-accent);
		border-color: var(--accent-violet);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}
</style>
