<script lang="ts">
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import PreviewTree from './PreviewTree.svelte';
	import {
		buildPreviewTree,
		planConversions,
		type DestinationBase,
		type Grouping,
		type OutputKind,
		type Rule,
		type SortOrder,
		type SourceFile
	} from './engine';
	import {
		createDirectorySink,
		createZipSink,
		readDirectoryHandle,
		readFileList,
		runPlan,
		supportsDirectoryWrite
	} from './execute';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	/* Explicit maps rather than building keys from the values: the values carry
	   hyphens and the keys carry underscores, so a template literal would silently
	   miss every time. */
	const ACTION_LABELS: Record<OutputKind, Parameters<Translate>[0]> = {
		pdf: 'toolUi.bulkAction_pdf',
		jpeg: 'toolUi.bulkAction_jpeg',
		png: 'toolUi.bulkAction_png',
		webp: 'toolUi.bulkAction_webp',
		copy: 'toolUi.bulkAction_copy'
	};

	const GROUP_LABELS: Record<Grouping, Parameters<Translate>[0]> = {
		'per-folder': 'toolUi.bulkGroup_per_folder',
		'per-file': 'toolUi.bulkGroup_per_file'
	};

	const SORT_LABELS: Record<SortOrder, Parameters<Translate>[0]> = {
		natural: 'toolUi.bulkSort_natural',
		name: 'toolUi.bulkSort_name',
		modified: 'toolUi.bulkSort_modified'
	};

	const BASE_LABELS: Record<DestinationBase, Parameters<Translate>[0]> = {
		parent: 'toolUi.bulkBase_parent',
		same: 'toolUi.bulkBase_same',
		mirror: 'toolUi.bulkBase_mirror',
		flat: 'toolUi.bulkBase_flat',
		root: 'toolUi.bulkBase_root'
	};

	const ACTIONS = Object.keys(ACTION_LABELS) as OutputKind[];
	const GROUPINGS = Object.keys(GROUP_LABELS) as Grouping[];
	const SORTS = Object.keys(SORT_LABELS) as SortOrder[];
	const BASES = Object.keys(BASE_LABELS) as DestinationBase[];

	let files = $state<SourceFile[]>([]);
	let blobs = $state<Map<string, File>>(new Map());
	let rootName = $state('');
	/* Reactive: the "write into the folder" button only exists when we hold a handle. */
	let rootHandle = $state<FileSystemDirectoryHandle | null>(null);

	let busy = $state(false);
	let problem = $state<string | null>(null);
	let progress = $state<{ done: number; total: number; path: string } | null>(null);
	let report = $state<{ written: number; failures: { path: string; reason: string }[] } | null>(
		null
	);
	let controller: AbortController | null = null;

	let folderInput = $state<HTMLInputElement | null>(null);

	function newRule(): Rule {
		return {
			id: crypto.randomUUID(),
			label: t('toolUi.bulkNewRule'),
			enabled: true,
			select: { extensions: ['jpg', 'jpeg', 'png'], folderGlob: '', namePattern: '', depth: null },
			group: 'per-folder',
			action: 'pdf',
			sort: 'natural',
			destination: { base: 'parent', newRoot: '', template: '{common}' }
		};
	}

	let rules = $state<Rule[]>([newRule()]);

	const plan = $derived(planConversions(files, rules));
	const tree = $derived(buildPreviewTree(files, plan));
	const canWriteFolder = supportsDirectoryWrite();

	async function pickFolder() {
		problem = null;
		report = null;

		try {
			// @ts-expect-error — showDirectoryPicker is Chromium-only and not in lib.dom yet.
			const handle: FileSystemDirectoryHandle = await window.showDirectoryPicker({
				mode: 'readwrite'
			});
			rootHandle = handle;
			busy = true;
			const loaded = await readDirectoryHandle(handle);
			files = loaded.files;
			blobs = loaded.blobs;
			rootName = loaded.rootName;
		} catch (cause) {
			// An abort is the user closing the picker, which is not an error.
			if (!(cause instanceof DOMException && cause.name === 'AbortError')) {
				problem = t('ui.error');
			}
		} finally {
			busy = false;
		}
	}

	function pickViaInput(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		if (!input.files || input.files.length === 0) return;

		problem = null;
		report = null;
		rootHandle = null;

		const loaded = readFileList(input.files);
		files = loaded.files;
		blobs = loaded.blobs;
		rootName = loaded.rootName;
		input.value = '';
	}

	function save(blob: Blob, filename: string) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(url), 60_000);
	}

	async function run(toFolder: boolean) {
		if (plan.outputs.length === 0 || busy) return;

		busy = true;
		problem = null;
		report = null;
		controller = new AbortController();

		const sink =
			toFolder && rootHandle
				? createDirectorySink(rootHandle)
				: createZipSink(`${rootName || 'converted'}.zip`, save);

		try {
			const result = await runPlan(plan, blobs, sink, {
				signal: controller.signal,
				onProgress: (done, total, path) => (progress = { done, total, path })
			});
			report = { written: result.written, failures: result.failures };

			// Writing into the folder changes what is on disk, so re-read it rather than
			// leaving a preview that no longer matches reality.
			if (toFolder && rootHandle) {
				const reloaded = await readDirectoryHandle(rootHandle);
				files = reloaded.files;
				blobs = reloaded.blobs;
			}
		} catch {
			problem = t('ui.error');
		} finally {
			busy = false;
			progress = null;
			controller = null;
		}
	}

	function addRule() {
		rules = [...rules, newRule()];
	}

	function removeRule(id: string) {
		rules = rules.filter((rule) => rule.id !== id);
	}

	function setExtensions(rule: Rule, value: string) {
		rule.select.extensions = value
			.split(/[,\s]+/)
			.map((part) => part.trim().replace(/^\./, '').toLowerCase())
			.filter((part) => part !== '');
	}

	const totalBytes = $derived(files.reduce((sum, file) => sum + file.size, 0));
	const blocked = $derived(plan.conflicts.length > 0 || plan.overwrites.length > 0);
</script>

<div class="tool">
	<p class="notice">{t('toolUi.bulkIntro')}</p>

	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	<div class="pick">
		{#if canWriteFolder}
			<button type="button" class="primary" onclick={pickFolder} disabled={busy}>
				{t('toolUi.bulkPickFolder')}
			</button>
		{/if}
		<label class="chip" for="bulk-folder">{t('toolUi.bulkPickFolderRead')}</label>
		<input
			bind:this={folderInput}
			id="bulk-folder"
			class="visually-hidden"
			type="file"
			multiple
			webkitdirectory
			onchange={pickViaInput}
		/>

		{#if files.length > 0}
			<span class="loaded">
				{rootName} · {t('toolUi.bulkFileCount', { count: files.length })} ·
				{formatBytes(totalBytes, BCP47[locale])}
			</span>
		{/if}
	</div>

	{#if !canWriteFolder}
		<p class="hint">{t('toolUi.bulkNoWriteSupport')}</p>
	{/if}

	{#if files.length > 0}
		<section class="rules" aria-labelledby="rules-heading">
			<div class="section-head">
				<h3 id="rules-heading">{t('toolUi.bulkRules')}</h3>
				<button type="button" onclick={addRule}>{t('toolUi.bulkAddRule')}</button>
			</div>

			{#each rules as rule (rule.id)}
				<fieldset>
					<legend>
						<input class="label" type="text" bind:value={rule.label} aria-label={t('toolUi.bulkRuleName')} />
					</legend>

					<div class="grid">
						<label class="check">
							<input type="checkbox" bind:checked={rule.enabled} />
							{t('toolUi.bulkEnabled')}
						</label>

						<label>
							{t('toolUi.bulkExtensions')}
							<input
								type="text"
								value={rule.select.extensions.join(', ')}
								placeholder="jpg, png"
								oninput={(event) => setExtensions(rule, event.currentTarget.value)}
							/>
						</label>

						<label>
							{t('toolUi.bulkFolderGlob')}
							<input type="text" bind:value={rule.select.folderGlob} placeholder="**" />
						</label>

						<label>
							{t('toolUi.bulkNamePattern')}
							<input type="text" bind:value={rule.select.namePattern} placeholder="^IMG_(\d+)" />
						</label>

						<label>
							{t('toolUi.bulkGroup')}
							<select bind:value={rule.group}>
								{#each GROUPINGS as option (option)}
									<option value={option}>{t(GROUP_LABELS[option])}</option>
								{/each}
							</select>
						</label>

						<label>
							{t('toolUi.bulkAction')}
							<select bind:value={rule.action}>
								{#each ACTIONS as option (option)}
									<option value={option}>{t(ACTION_LABELS[option])}</option>
								{/each}
							</select>
						</label>

						<label>
							{t('toolUi.bulkSort')}
							<select bind:value={rule.sort}>
								{#each SORTS as option (option)}
									<option value={option}>{t(SORT_LABELS[option])}</option>
								{/each}
							</select>
						</label>

						<label>
							{t('toolUi.bulkDestination')}
							<select bind:value={rule.destination.base}>
								{#each BASES as option (option)}
									<option value={option}>{t(BASE_LABELS[option])}</option>
								{/each}
							</select>
						</label>

						{#if rule.destination.base === 'mirror' || rule.destination.base === 'flat'}
							<label>
								{t('toolUi.bulkNewRoot')}
								<input
									type="text"
									bind:value={rule.destination.newRoot}
									placeholder="Documentos PDF"
								/>
							</label>
						{/if}

						<label>
							{t('toolUi.bulkTemplate')}
							<input type="text" bind:value={rule.destination.template} placeholder="{'{common}'}" />
						</label>
					</div>

					<div class="rule-foot">
						<span class="hint">{t('toolUi.bulkTemplateTokens')}</span>
						{#if rules.length > 1}
							<button type="button" onclick={() => removeRule(rule.id)}>
								{t('toolUi.bulkRemoveRule')}
							</button>
						{/if}
					</div>
				</fieldset>
			{/each}
		</section>

		<section class="preview" aria-labelledby="preview-heading">
			<div class="section-head">
				<h3 id="preview-heading">{t('toolUi.bulkPreview')}</h3>
				<span class="count">
					{t('toolUi.bulkWillCreate', { count: plan.outputs.length })}
					{#if plan.untouched.length > 0}
						· {t('toolUi.bulkUntouched', { count: plan.untouched.length })}
					{/if}
				</span>
			</div>

			{#if plan.conflicts.length > 0}
				<div class="alert" role="alert">
					<p>{t('toolUi.bulkConflicts', { count: plan.conflicts.length })}</p>
					<ul>
						{#each plan.conflicts.slice(0, 5) as conflict (conflict.path)}
							<li><code>{conflict.path}</code> × {conflict.count}</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if plan.overwrites.length > 0}
				<div class="alert" role="alert">
					<p>{t('toolUi.bulkOverwrites', { count: plan.overwrites.length })}</p>
					<ul>
						{#each plan.overwrites.slice(0, 5) as path (path)}
							<li><code>{path}</code></li>
						{/each}
					</ul>
				</div>
			{/if}

			<div class="tree">
				<ul>
					{#each tree.children as child (child.path + (child.output ? ':out' : ''))}
						<PreviewTree {t} node={child} />
					{/each}
				</ul>
			</div>
		</section>

		<div class="actions">
			{#if progress}
				<p class="progress" aria-live="polite">
					{t('editor.exporting', { done: progress.done, total: progress.total })}
					<span class="path">{progress.path}</span>
				</p>
				<button type="button" onclick={() => controller?.abort()}>{t('ui.cancel')}</button>
			{:else}
				{#if rootHandle}
					<button
						type="button"
						class="primary"
						onclick={() => run(true)}
						disabled={busy || plan.outputs.length === 0 || blocked}
					>
						{t('toolUi.bulkWriteToFolder')}
					</button>
				{/if}
				<button
					type="button"
					onclick={() => run(false)}
					disabled={busy || plan.outputs.length === 0}
				>
					{t('toolUi.bulkDownloadZip')}
				</button>
			{/if}
		</div>

		{#if blocked}
			<p class="hint">{t('toolUi.bulkBlocked')}</p>
		{/if}

		{#if report}
			<div class="report" role="status">
				<p>{t('toolUi.bulkWritten', { count: report.written })}</p>
				{#if report.failures.length > 0}
					<details>
						<summary>{t('toolUi.bulkFailed', { count: report.failures.length })}</summary>
						<ul>
							{#each report.failures as failure (failure.path)}
								<li><code>{failure.path}</code> — {failure.reason}</li>
							{/each}
						</ul>
					</details>
				{/if}
			</div>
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
		border-left: 3px solid var(--accent-magenta);
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 52rem;
	}

	.pick {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--unit) * 2);
	}

	.loaded {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.hint {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 52rem;
	}

	.section-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
		margin-bottom: calc(var(--unit) * 3);
	}

	h3 {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.count {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.rules {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	fieldset {
		border: 1px solid var(--rule);
		margin: 0;
		padding: calc(var(--unit) * 3);
		background: var(--surface);
	}

	legend {
		padding: 0 calc(var(--unit));
	}

	.label {
		background: transparent;
		border: 0;
		border-bottom: 1px solid var(--rule);
		color: var(--text);
		font-size: var(--step-small);
		padding: 2px 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: calc(var(--unit) * 3);
	}

	label {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	label.check {
		flex-direction: row;
		align-items: center;
		text-transform: none;
		letter-spacing: normal;
		font-size: var(--step-small);
	}

	input[type='text'],
	select {
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text);
		text-transform: none;
		letter-spacing: normal;
	}

	.rule-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
		margin-top: calc(var(--unit) * 3);
		padding-top: calc(var(--unit) * 3);
		border-top: 1px solid var(--rule);
	}

	.preview {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.tree {
		max-height: 26rem;
		overflow: auto;
		background: var(--bg);
		padding: calc(var(--unit) * 3);
	}

	.tree ul {
		margin: 0;
		padding: 0;
	}

	.alert {
		background: color-mix(in oklab, var(--accent-crimson) 14%, transparent);
		border-left: 3px solid var(--accent-crimson);
		padding: calc(var(--unit) * 3);
		margin-bottom: calc(var(--unit) * 3);
		font-size: var(--step-small);
	}

	.alert p {
		margin: 0 0 calc(var(--unit));
	}

	.alert ul,
	.report ul {
		margin: 0;
		padding-left: calc(var(--unit) * 5);
	}

	code {
		font-family: var(--font-mono);
		overflow-wrap: anywhere;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--unit) * 3);
	}

	.progress {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
	}

	.path {
		display: block;
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}

	.report {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
		font-size: var(--step-small);
	}

	.report p {
		margin: 0;
	}

	button,
	.chip {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 2) calc(var(--unit) * 3);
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
		background: var(--accent-magenta);
		color: var(--on-accent);
		border-color: var(--accent-magenta);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}
</style>
