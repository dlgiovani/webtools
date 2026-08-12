<script lang="ts">
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';
	import { EC_LEVELS, encodeQr, toSvg, type EcLevel } from './qr';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	let content = $state('https://example.com');
	let level = $state<EcLevel>('M');
	let moduleSize = $state(8);

	const result = $derived.by(() => {
		if (content === '') return { qr: null, error: null as string | null };
		try {
			return { qr: encodeQr(content, level), error: null };
		} catch {
			return { qr: null, error: t('toolUi.qrTooLong') };
		}
	});

	const svg = $derived(result.qr ? toSvg(result.qr, moduleSize, 4) : '');

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	function downloadSvg() {
		if (!svg) return;
		save(new Blob([svg], { type: 'image/svg+xml' }), 'qr-code.svg');
	}

	/** Drawn straight from the module grid rather than rasterising the SVG, so the
	    PNG has exact pixel boundaries with no resampling. */
	function downloadPng() {
		const qr = result.qr;
		if (!qr) return;

		const quiet = 4;
		const span = qr.size + quiet * 2;
		const canvas = document.createElement('canvas');
		canvas.width = span * moduleSize;
		canvas.height = span * moduleSize;

		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		ctx.fillStyle = '#ffffff';
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = '#000000';

		for (let row = 0; row < qr.size; row += 1) {
			for (let column = 0; column < qr.size; column += 1) {
				if (!qr.modules[row][column]) continue;
				ctx.fillRect(
					(column + quiet) * moduleSize,
					(row + quiet) * moduleSize,
					moduleSize,
					moduleSize
				);
			}
		}

		canvas.toBlob((blob) => {
			if (blob) save(blob, 'qr-code.png');
		}, 'image/png');
	}
</script>

<div class="tool">
	<div class="side">
		<TextArea label={t('toolUi.content')} bind:value={content} rows={6} />

		<fieldset>
			<legend>{t('toolUi.errorCorrection')}</legend>
			<div class="options">
				{#each EC_LEVELS as option (option)}
					<label class="chip" class:selected={level === option}>
						<input
							type="radio"
							name="ec"
							value={option}
							checked={level === option}
							onchange={() => (level = option)}
							class="visually-hidden"
						/>
						{option}
					</label>
				{/each}
			</div>
			<p class="hint">{t('toolUi.errorCorrectionHint')}</p>
		</fieldset>

		<label class="size">
			{t('toolUi.moduleSize')}
			<input type="range" min="4" max="16" bind:value={moduleSize} />
			<output>{moduleSize} px</output>
		</label>

		<div class="actions">
			<button type="button" onclick={downloadPng} disabled={!result.qr}>
				{t('toolUi.downloadPng')}
			</button>
			<button type="button" onclick={downloadSvg} disabled={!result.qr}>
				{t('toolUi.downloadSvg')}
			</button>
		</div>
	</div>

	<div class="output">
		{#if result.error}
			<p class="problem" role="alert">{result.error}</p>
		{:else if result.qr}
			<!-- The SVG is generated in this module from a plain module grid; no user
			     markup reaches it, so there is nothing to sanitise. -->
			<div class="code" role="img" aria-label={t('toolUi.qrAlt', { content })}>
				{@html svg}
			</div>
			<p class="meta">
				{t('toolUi.qrVersion', {
					version: result.qr.version,
					level: result.qr.level
				})} · {result.qr.size} × {result.qr.size}
			</p>
		{/if}
	</div>
</div>

<style>
	.tool {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: calc(var(--gutter) * 2);
		align-items: start;
	}

	@media (max-width: 50rem) {
		.tool {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	.side {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	fieldset {
		border: 0;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
	}

	legend {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		padding: 0;
	}

	.options,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.chip,
	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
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

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.hint {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.size {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.size output {
		font-family: var(--font-mono);
	}

	.output {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
		align-items: center;
	}

	.code {
		line-height: 0;
		background: #ffffff;
		padding: 0;
		border: 1px solid var(--rule);
	}

	.code :global(svg) {
		display: block;
		max-width: 100%;
		height: auto;
	}

	.meta {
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
