<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	/* Web Crypto offers exactly these four. MD5 is absent by design, and this tool
	   will not pretend otherwise by shipping a hand-rolled one. */
	const ALGORITHMS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;
	type Algorithm = (typeof ALGORITHMS)[number];

	let algorithm = $state<Algorithm>('SHA-256');
	let text = $state('webtools');
	let fileName = $state<string | null>(null);
	let fileBytes = $state<ArrayBuffer | null>(null);
	let digest = $state('');
	let busy = $state(false);

	function toHex(buffer: ArrayBuffer): string {
		return Array.from(new Uint8Array(buffer))
			.map((byte) => byte.toString(16).padStart(2, '0'))
			.join('');
	}

	$effect(() => {
		const algo = algorithm;
		const bytes = fileBytes;
		const value = text;
		let cancelled = false;

		busy = true;
		const payload = bytes ?? new TextEncoder().encode(value);

		crypto.subtle
			.digest(algo, payload)
			.then((result) => {
				if (!cancelled) {
					digest = toHex(result);
					busy = false;
				}
			})
			.catch(() => {
				if (!cancelled) {
					digest = '';
					busy = false;
				}
			});

		return () => {
			cancelled = true;
		};
	});

	async function chooseFile(event: Event) {
		const file = (event.currentTarget as HTMLInputElement).files?.[0];
		if (!file) return;
		fileName = file.name;
		fileBytes = await file.arrayBuffer();
	}

	function clearFile() {
		fileName = null;
		fileBytes = null;
	}

	const fileInputId = $props.id();
</script>

<div class="tool">
	<div class="controls">
		<fieldset>
			<legend>{t('toolUi.algorithm')}</legend>
			<div class="options">
				{#each ALGORITHMS as option (option)}
					<label class="chip" class:selected={algorithm === option}>
						<input
							type="radio"
							name="algorithm"
							value={option}
							checked={algorithm === option}
							onchange={() => (algorithm = option)}
							class="visually-hidden"
						/>
						{option}
					</label>
				{/each}
			</div>
		</fieldset>
	</div>

	{#if fileName}
		<p class="file">
			<span>{fileName}</span>
			<button type="button" onclick={clearFile}>{t('toolUi.clear')}</button>
		</p>
	{:else}
		<TextArea label={t('toolUi.input')} bind:value={text} rows={6} />
	{/if}

	<p class="pick">
		<label class="chip" for={fileInputId}>{t('toolUi.hashFile')}</label>
		<input id={fileInputId} class="visually-hidden" type="file" onchange={chooseFile} />
	</p>

	<div class="result">
		<div class="head">
			<span class="label">{algorithm}</span>
			<CopyButton {t} value={digest} />
		</div>
		<output aria-live="polite">{busy ? t('ui.working') : digest}</output>
	</div>
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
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

	.options,
	.pick {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
		margin: 0;
	}

	.chip {
		border: 1px solid var(--rule);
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

	.file {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 3);
		margin: 0;
		padding: calc(var(--unit) * 3);
		background: var(--surface);
		font-family: var(--font-mono);
		font-size: var(--step-small);
	}

	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	.result {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
		padding: calc(var(--unit) * 4);
		background: var(--surface);
	}

	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
	}

	.label {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	output {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		line-height: 1.7;
		word-break: break-all;
	}
</style>
