<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';
	import { htmlToMarkdown, htmlToText, markdownToHtml, textToHtml } from './markdown';
	import { printHtml, standaloneHtml } from './print';
	import { sanitizeHtml } from './sanitize';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	type Format = 'markdown' | 'html' | 'text';
	const FORMATS: Format[] = ['markdown', 'html', 'text'];

	const LABELS: Record<Format, Parameters<Translate>[0]> = {
		markdown: 'toolUi.docMarkdown',
		html: 'toolUi.docHtml',
		text: 'toolUi.docText'
	};

	const SAMPLE = `# Meeting notes

A short paragraph with **bold**, *italic* and \`inline code\`.

## Decisions

1. Ship the converter
2. Keep everything client-side

- [Read the brief](https://example.com)
- Nested:
  - one
  - two

> Anything not on the allowlist is dropped.

| Item | Owner |
| --- | --- |
| Parser | Ada |
| Preview | Grace |

\`\`\`js
const total = items.reduce((sum, n) => sum + n, 0);
\`\`\`
`;

	let source = $state(SAMPLE);
	let from = $state<Format>('markdown');
	let to = $state<Format>('html');
	let showPreview = $state(true);
	let fileInput = $state<HTMLInputElement | null>(null);
	let fileName = $state('document');

	/** Everything routes through HTML, so there are three converters, not nine. */
	const asHtml = $derived.by(() => {
		if (source.trim() === '') return '';
		if (from === 'markdown') return markdownToHtml(source);
		if (from === 'text') return textToHtml(source);
		return sanitizeHtml(source);
	});

	const output = $derived.by(() => {
		if (asHtml === '') return '';
		if (to === 'html') return asHtml;
		if (to === 'markdown') return htmlToMarkdown(asHtml);
		return htmlToText(asHtml);
	});

	/* The preview renders HTML, so it always goes through the sanitiser — even when
	   the HTML came from our own Markdown converter, which already escapes. Two cheap
	   layers beat one that has to be perfect. */
	const preview = $derived(asHtml === '' ? '' : sanitizeHtml(asHtml));

	const EXTENSIONS: Record<Format, string> = { markdown: 'md', html: 'html', text: 'txt' };
	const MIMES: Record<Format, string> = {
		markdown: 'text/markdown',
		html: 'text/html',
		text: 'text/plain'
	};

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	function download() {
		if (output === '') return;
		const body = to === 'html' ? standaloneHtml(output, fileName) : output;
		save(new Blob([body], { type: MIMES[to] }), `${fileName}.${EXTENSIONS[to]}`);
	}

	function toPdf() {
		if (preview === '') return;
		printHtml(preview, fileName);
	}

	async function load(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;

		source = await file.text();
		fileName = file.name.replace(/\.[^.]+$/, '') || 'document';

		const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
		if (extension === 'md' || extension === 'markdown') from = 'markdown';
		else if (extension === 'html' || extension === 'htm') from = 'html';
		else from = 'text';
	}

	function swap() {
		if (output === '') return;
		source = output;
		const previous = from;
		from = to;
		to = previous;
	}
</script>

<div class="tool">
	<div class="controls">
		<label>
			{t('toolUi.from')}
			<select bind:value={from}>
				{#each FORMATS as format (format)}
					<option value={format}>{t(LABELS[format])}</option>
				{/each}
			</select>
		</label>

		<label>
			{t('toolUi.to')}
			<select bind:value={to}>
				{#each FORMATS as format (format)}
					<option value={format}>{t(LABELS[format])}</option>
				{/each}
			</select>
		</label>

		<button type="button" onclick={swap} disabled={output === ''}>{t('toolUi.swap')}</button>
		<label class="chip" for="doc-file">{t('toolUi.docOpenFile')}</label>
		<input
			bind:this={fileInput}
			id="doc-file"
			class="visually-hidden"
			type="file"
			accept=".md,.markdown,.html,.htm,.txt,text/*"
			onchange={load}
		/>
		<CopyButton {t} value={output} />
	</div>

	<div class="panes">
		<TextArea label={t('toolUi.input')} bind:value={source} rows={18} />
		<TextArea label={t('toolUi.output')} value={output} readonly rows={18} />
	</div>

	<div class="actions">
		<button type="button" class="primary" onclick={download} disabled={output === ''}>
			{t('toolUi.docDownload', { format: EXTENSIONS[to].toUpperCase() })}
		</button>
		<button type="button" onclick={toPdf} disabled={preview === ''}>
			{t('toolUi.docToPdf')}
		</button>
		<label class="check">
			<input type="checkbox" bind:checked={showPreview} />
			{t('toolUi.docShowPreview')}
		</label>
	</div>

	<p class="hint">{t('toolUi.docPdfNote')}</p>

	{#if showPreview && preview !== ''}
		<section class="preview" aria-labelledby="preview-heading">
			<h3 id="preview-heading">{t('toolUi.docPreview')}</h3>
			<!-- Sanitised immediately above by an allowlist; raw HTML from Markdown is
			     escaped at the source as well. -->
			<div class="rendered">{@html preview}</div>
		</section>
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.controls,
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: calc(var(--unit) * 2);
	}

	.actions {
		align-items: center;
	}

	label {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	select {
		background: var(--bg);
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-size: var(--step-small);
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

	button:hover:not(:disabled),
	.chip:hover {
		border-color: var(--text);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	button.primary {
		background: var(--accent-orange);
		color: var(--on-accent);
		border-color: var(--accent-orange);
	}

	.check {
		flex-direction: row;
		align-items: center;
		gap: calc(var(--unit) * 2);
		color: var(--text);
	}

	.panes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gutter);
	}

	@media (max-width: 50rem) {
		.panes {
			grid-template-columns: 1fr;
		}
	}

	.hint {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 52rem;
	}

	.preview {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	h3 {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		margin-bottom: calc(var(--unit) * 3);
	}

	.rendered {
		background: var(--bg);
		padding: calc(var(--unit) * 5);
		max-height: 34rem;
		overflow: auto;
	}

	/* The preview shows document structure, so it opts out of the Metro chrome and
	   uses ordinary document typography. */
	.rendered :global(h1),
	.rendered :global(h2),
	.rendered :global(h3) {
		font-weight: 600;
		line-height: 1.25;
		margin: 1.2em 0 0.4em;
	}

	.rendered :global(h1) {
		font-size: 1.6rem;
	}

	.rendered :global(h2) {
		font-size: 1.3rem;
	}

	.rendered :global(p) {
		margin: 0 0 0.8em;
	}

	.rendered :global(pre) {
		background: var(--surface-2);
		padding: calc(var(--unit) * 3);
		overflow-x: auto;
	}

	.rendered :global(code) {
		font-family: var(--font-mono);
		font-size: 0.9em;
	}

	.rendered :global(blockquote) {
		margin: 0 0 0.8em;
		padding-left: calc(var(--unit) * 3);
		border-left: 3px solid var(--rule);
		color: var(--text-muted);
	}

	.rendered :global(table) {
		width: 100%;
		border-collapse: collapse;
		margin-bottom: 0.8em;
	}

	.rendered :global(th),
	.rendered :global(td) {
		border: 1px solid var(--rule);
		padding: calc(var(--unit)) calc(var(--unit) * 2);
		text-align: left;
	}

	.rendered :global(img) {
		max-width: 100%;
		height: auto;
	}
</style>
