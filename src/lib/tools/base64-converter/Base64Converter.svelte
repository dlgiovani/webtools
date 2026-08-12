<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	let mode = $state<'encode' | 'decode'>('encode');
	let text = $state('webtools — runs locally');
	let dataUri = $state(false);
	let fileName = $state<string | null>(null);
	let fileMime = $state('application/octet-stream');

	/** `btoa` only accepts latin-1, so UTF-8 has to be widened by hand first. */
	function encodeBase64(bytes: Uint8Array): string {
		let binary = '';
		for (const byte of bytes) binary += String.fromCharCode(byte);
		return btoa(binary);
	}

	function decodeBase64(value: string): Uint8Array {
		const binary = atob(value.replace(/\s+/g, ''));
		const bytes = new Uint8Array(binary.length);
		for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
		return bytes;
	}

	const result = $derived.by(() => {
		if (text.trim() === '') return { text: '', error: null as string | null };

		try {
			if (mode === 'encode') {
				const encoded = encodeBase64(new TextEncoder().encode(text));
				return { text: dataUri ? `data:${fileMime};base64,${encoded}` : encoded, error: null };
			}

			const withoutPrefix = text.replace(/^data:[^;]*;base64,/, '');
			return { text: new TextDecoder().decode(decodeBase64(withoutPrefix)), error: null };
		} catch {
			return { text: '', error: t('toolUi.invalidBase64') };
		}
	});

	async function chooseFile(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		const bytes = new Uint8Array(await file.arrayBuffer());
		fileName = file.name;
		fileMime = file.type || 'application/octet-stream';
		mode = 'encode';
		dataUri = true;
		// Encoding is driven by the text box, so put the encoded bytes straight in the output
		// by switching the input to the file's own decoded form.
		text = '';
		encodedFile = `data:${fileMime};base64,${encodeBase64(bytes)}`;
		input.value = '';
	}

	let encodedFile = $state('');

	function clearFile() {
		fileName = null;
		encodedFile = '';
	}

	const output = $derived(fileName ? encodedFile : result.text);
	const fileInputId = $props.id();
</script>

<div class="tool">
	<div class="controls">
		<div class="options" role="group" aria-label={t('toolUi.mode')}>
			<button
				type="button"
				class:selected={mode === 'encode'}
				aria-pressed={mode === 'encode'}
				onclick={() => (mode = 'encode')}
			>
				{t('toolUi.encode')}
			</button>
			<button
				type="button"
				class:selected={mode === 'decode'}
				aria-pressed={mode === 'decode'}
				onclick={() => (mode = 'decode')}
			>
				{t('toolUi.decode')}
			</button>
		</div>

		{#if mode === 'encode' && !fileName}
			<label class="check">
				<input type="checkbox" bind:checked={dataUri} />
				{t('toolUi.asDataUri')}
			</label>
		{/if}

		<label class="chip" for={fileInputId}>{t('toolUi.encodeFile')}</label>
		<input id={fileInputId} class="visually-hidden" type="file" onchange={chooseFile} />

		<CopyButton {t} value={output} />
	</div>

	{#if fileName}
		<p class="file">
			<span>{fileName}</span>
			<button type="button" onclick={clearFile}>{t('toolUi.clear')}</button>
		</p>
	{:else}
		<TextArea label={t('toolUi.input')} bind:value={text} rows={8} />
	{/if}

	<TextArea
		label={t('toolUi.output')}
		value={output}
		readonly
		rows={8}
		note={result.error ?? undefined}
		tone={result.error ? 'error' : 'normal'}
	/>
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--unit) * 2);
	}

	.options {
		display: flex;
		gap: calc(var(--unit) * 2);
	}

	button,
	.chip {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button:hover,
	.chip:hover {
		border-color: var(--text);
	}

	button.selected {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}

	.check {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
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
</style>
