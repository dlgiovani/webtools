<script lang="ts">
	import { createZip, uniqueNames, type ZipEntry } from '$lib/files/zip';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import {
		buildPdf,
		move,
		pagesOf,
		readDocument,
		splitPdf,
		turn,
		type PageRef,
		type SourceDoc,
		type SplitMode
	} from './pdf';
	import { releaseAll, renderThumbnail } from './thumbnails';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	let docs = $state<SourceDoc[]>([]);
	let pages = $state<PageRef[]>([]);
	let selected = $state<Set<string>>(new Set());
	let thumbnails = $state<Map<string, string>>(new Map());

	let busy = $state(false);
	let problem = $state<string | null>(null);
	let dragging = $state(false);
	let splitMode = $state<SplitMode>('single');
	let ranges = $state('1-2, 3');

	let fileInput = $state<HTMLInputElement | null>(null);

	const baseName = $derived(docs[0]?.name.replace(/\.[^.]+$/, '') || 'document');

	async function addFiles(list: FileList | null | undefined) {
		const files = Array.from(list ?? []).filter((file) =>
			file.name.toLowerCase().endsWith('.pdf') || file.type === 'application/pdf'
		);
		if (files.length === 0) return;

		busy = true;
		problem = null;

		try {
			for (const file of files) {
				try {
					const doc = await readDocument(file);
					docs = [...docs, doc];
					pages = [...pages, ...pagesOf(doc)];
				} catch {
					problem = t('toolUi.pdfUnreadable', { name: file.name });
				}
			}
			void loadThumbnails();
		} finally {
			busy = false;
		}
	}

	/** Renders lazily and in order, so the first pages appear while the rest follow. */
	async function loadThumbnails() {
		for (const page of pages) {
			if (thumbnails.has(page.id)) continue;

			const doc = docs.find((candidate) => candidate.id === page.docId);
			if (!doc) continue;

			const url = await renderThumbnail(doc.id, doc.bytes, page.index);
			if (url) {
				thumbnails = new Map(thumbnails).set(page.id, url);
			}
		}
	}

	function toggle(id: string) {
		const next = new Set(selected);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		selected = next;
	}

	function selectAll() {
		selected = new Set(pages.map((page) => page.id));
	}

	function selectNone() {
		selected = new Set();
	}

	const targets = $derived(
		selected.size > 0 ? pages.filter((page) => selected.has(page.id)) : pages
	);

	function rotateSelected(direction: -1 | 1) {
		const ids = new Set(targets.map((page) => page.id));
		pages = pages.map((page) =>
			ids.has(page.id) ? { ...page, rotation: turn(page.rotation, direction) } : page
		);
	}

	function deleteSelected() {
		if (selected.size === 0) return;
		pages = pages.filter((page) => !selected.has(page.id));
		selected = new Set();
	}

	function reverseAll() {
		pages = [...pages].reverse();
	}

	function shift(index: number, direction: -1 | 1) {
		pages = move(pages, index, index + direction);
	}

	function duplicate(index: number) {
		const page = pages[index];
		const copy: PageRef = { ...page, id: crypto.randomUUID() };
		const next = [...pages];
		next.splice(index + 1, 0, copy);
		pages = next;
		// The duplicate shows the same rendered page, so reuse the thumbnail.
		const url = thumbnails.get(page.id);
		if (url) thumbnails = new Map(thumbnails).set(copy.id, url);
	}

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function exportResult() {
		if (pages.length === 0 || busy) return;

		busy = true;
		problem = null;

		try {
			const parts = await splitPdf(docs, pages, splitMode, ranges, baseName);

			if (parts.length === 0) {
				problem = t('toolUi.pdfNothingToExport');
				return;
			}

			if (parts.length === 1) {
				save(new Blob([parts[0].bytes], { type: 'application/pdf' }), parts[0].name);
				return;
			}

			const names = uniqueNames(parts.map((part) => part.name));
			const entries: ZipEntry[] = parts.map((part, index) => ({
				name: names[index],
				data: part.bytes
			}));
			save(createZip(entries), `${baseName}-split.zip`);
		} catch {
			problem = t('ui.error');
		} finally {
			busy = false;
		}
	}

	function reset() {
		docs = [];
		pages = [];
		selected = new Set();
		thumbnails = new Map();
		problem = null;
		void releaseAll();
	}

	$effect(() => () => void releaseAll());

	const totalBytes = $derived(docs.reduce((sum, doc) => sum + doc.bytes.length, 0));
</script>

<div class="tool">
	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	<input
		bind:this={fileInput}
		class="visually-hidden"
		type="file"
		accept="application/pdf,.pdf"
		multiple
		tabindex={-1}
		aria-label={t('ui.chooseFiles')}
		onchange={(event) => {
			addFiles(event.currentTarget.files);
			event.currentTarget.value = '';
		}}
	/>

	{#if pages.length === 0}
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
			<p class="prompt">{t('toolUi.pdfDrop')}</p>
			<p class="hint">{t('toolUi.pdfDropHint')}</p>
			<button type="button" onclick={() => fileInput?.click()} disabled={busy}>
				{busy ? t('ui.working') : t('ui.chooseFiles')}
			</button>
		</div>
	{:else}
		<div class="bar">
			<span class="count">
				{t('toolUi.pdfPageCount', { count: pages.length })}
				{#if selected.size > 0}
					· {t('toolUi.pdfSelected', { count: selected.size })}
				{/if}
				· {formatBytes(totalBytes, BCP47[locale])}
			</span>

			<div class="bar-actions">
				<button type="button" onclick={() => fileInput?.click()}>{t('toolUi.pdfAddPdf')}</button>
				<button type="button" onclick={selectAll}>{t('toolUi.pdfSelectAll')}</button>
				<button type="button" onclick={selectNone} disabled={selected.size === 0}>
					{t('toolUi.pdfSelectNone')}
				</button>
			</div>
		</div>

		<div class="bar">
			<span class="scope">
				{selected.size > 0 ? t('toolUi.pdfActsOnSelected') : t('toolUi.pdfActsOnAll')}
			</span>
			<div class="bar-actions">
				<button type="button" onclick={() => rotateSelected(-1)}>{t('editor.rotateLeft')}</button>
				<button type="button" onclick={() => rotateSelected(1)}>{t('editor.rotateRight')}</button>
				<button type="button" onclick={reverseAll}>{t('toolUi.pdfReverse')}</button>
				<button type="button" onclick={deleteSelected} disabled={selected.size === 0}>
					{t('toolUi.pdfDelete')}
				</button>
			</div>
		</div>

		<ul class="grid">
			{#each pages as page, index (page.id)}
				{@const url = thumbnails.get(page.id)}
				<li class:selected={selected.has(page.id)}>
					<label class="pick">
						<input
							type="checkbox"
							checked={selected.has(page.id)}
							onchange={() => toggle(page.id)}
						/>
						<span class="visually-hidden">{page.label}</span>
						<span class="number" aria-hidden="true">{index + 1}</span>
					</label>

					<div class="thumb" style="--turn: {page.rotation}deg">
						{#if url}
							<img src={url} alt={page.label} />
						{:else}
							<span class="placeholder" aria-hidden="true">PDF</span>
						{/if}
					</div>

					<p class="label">{page.label}</p>

					<div class="page-actions">
						<button
							type="button"
							onclick={() => shift(index, -1)}
							disabled={index === 0}
							aria-label="{t('toolUi.pdfMoveEarlier')}: {page.label}">←</button
						>
						<button
							type="button"
							onclick={() => shift(index, 1)}
							disabled={index === pages.length - 1}
							aria-label="{t('toolUi.pdfMoveLater')}: {page.label}">→</button
						>
						<button
							type="button"
							onclick={() => duplicate(index)}
							aria-label="{t('toolUi.pdfDuplicate')}: {page.label}">+</button
						>
					</div>
				</li>
			{/each}
		</ul>

		<div class="export">
			<fieldset>
				<legend>{t('toolUi.pdfExportAs')}</legend>
				<div class="options">
					{#each ['single', 'each', 'ranges'] as const as mode (mode)}
						<label class="chip" class:selected={splitMode === mode}>
							<input
								type="radio"
								name="split"
								value={mode}
								checked={splitMode === mode}
								onchange={() => (splitMode = mode)}
								class="visually-hidden"
							/>
							{mode === 'single'
								? t('toolUi.pdfSplitSingle')
								: mode === 'each'
									? t('toolUi.pdfSplitEach')
									: t('toolUi.pdfSplitRanges')}
						</label>
					{/each}
				</div>

				{#if splitMode === 'ranges'}
					<label class="ranges">
						{t('toolUi.pdfRanges')}
						<input type="text" bind:value={ranges} placeholder="1-3, 5, 8-10" />
					</label>
					<p class="hint">{t('toolUi.pdfRangesHint')}</p>
				{/if}
			</fieldset>

			<div class="bar-actions">
				<button type="button" onclick={reset} disabled={busy}>{t('ui.reset')}</button>
				<button type="button" class="primary" onclick={exportResult} disabled={busy}>
					{busy ? t('ui.working') : t('toolUi.pdfExport')}
				</button>
			</div>
		</div>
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
		border-color: var(--accent-crimson);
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

	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
		background: var(--surface);
		padding: calc(var(--unit) * 3);
	}

	.count,
	.scope {
		font-size: var(--step-small);
		color: var(--text-muted);
		font-family: var(--font-mono);
	}

	.scope {
		font-family: var(--font-sans);
	}

	.bar-actions {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--gutter);
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.grid li {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		background: var(--surface);
		padding: calc(var(--unit) * 2);
		border: 2px solid transparent;
	}

	.grid li.selected {
		border-color: var(--accent-crimson);
	}

	.pick {
		display: flex;
		align-items: center;
		gap: calc(var(--unit));
		cursor: pointer;
	}

	.number {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.thumb {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 160px;
		background: var(--bg);
		overflow: hidden;
	}

	.thumb img {
		max-width: 100%;
		max-height: 100%;
		/* The card shows the rotation that will be written on export. */
		rotate: var(--turn);
		transition: rotate var(--dur) var(--ease);
	}

	.placeholder {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.label {
		margin: 0;
		font-size: 0.6875rem;
		color: var(--text-muted);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.page-actions {
		display: flex;
		gap: calc(var(--unit));
	}

	.page-actions button {
		flex: 1;
		padding: calc(var(--unit)) 0;
	}

	.export {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--gutter);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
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

	.options {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	.ranges {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	input[type='text'] {
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text);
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
		background: var(--accent-crimson);
		color: var(--on-accent);
		border-color: var(--accent-crimson);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}
</style>
