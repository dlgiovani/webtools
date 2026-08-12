<script lang="ts">
	import { createZip, uniqueNames, type ZipEntry } from '$lib/files/zip';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { formatBytes } from '$lib/tools/image-editor/render';
	import { expandPattern, MAX_URLS, nameFromUrl } from './pattern';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	let url = $state('');
	let usePattern = $state(false);
	let busy = $state(false);
	let problem = $state<string | null>(null);
	let progress = $state<{ done: number; total: number } | null>(null);

	interface Result {
		url: string;
		name: string;
		type: string;
		size: number;
		blob: Blob;
		objectUrl: string;
	}

	let results = $state<Result[]>([]);
	let failures = $state<{ url: string; reason: string }[]>([]);

	const expansion = $derived(usePattern ? expandPattern(url.trim()) : null);

	const patternError = $derived.by(() => {
		if (!expansion?.error) return null;
		const messages: Record<string, Parameters<Translate>[0]> = {
			'bad-range': 'toolUi.patternBadRange',
			'bad-choice': 'toolUi.patternBadChoice',
			'unclosed-bracket': 'toolUi.patternUnclosed',
			'unclosed-brace': 'toolUi.patternUnclosed'
		};
		return t(messages[expansion.error] ?? 'toolUi.patternBadRange');
	});

	function releaseAll() {
		for (const result of results) URL.revokeObjectURL(result.objectUrl);
		results = [];
		failures = [];
	}

	function validate(raw: string): URL | null {
		try {
			const parsed = new URL(raw);
			return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
		} catch {
			return null;
		}
	}

	async function grabOne(target: string): Promise<Result | { reason: string }> {
		const parsed = validate(target);
		if (!parsed) return { reason: t('toolUi.badUrl') };

		try {
			const response = await fetch(parsed.href, { mode: 'cors', redirect: 'follow' });
			if (!response.ok) return { reason: t('toolUi.fetchStatus', { status: response.status }) };

			const blob = await response.blob();
			return {
				url: parsed.href,
				name: nameFromUrl(parsed.href, 0),
				type: blob.type || 'application/octet-stream',
				size: blob.size,
				blob,
				objectUrl: URL.createObjectURL(blob)
			};
		} catch {
			// A cross-origin refusal is indistinguishable from a network failure here —
			// the browser withholds the detail on purpose — so say both plainly.
			return { reason: t('toolUi.corsBlocked') };
		}
	}

	async function grab(event: SubmitEvent) {
		event.preventDefault();
		if (busy || url.trim() === '') return;

		const targets = usePattern ? (expansion?.urls ?? []) : [url.trim()];
		if (targets.length === 0 || patternError) return;

		busy = true;
		problem = null;
		releaseAll();
		progress = { done: 0, total: targets.length };

		const collected: Result[] = [];
		const missed: { url: string; reason: string }[] = [];

		try {
			for (const [index, target] of targets.entries()) {
				const outcome = await grabOne(target);
				if ('reason' in outcome) missed.push({ url: target, reason: outcome.reason });
				else collected.push({ ...outcome, name: nameFromUrl(target, index) });

				progress = { done: index + 1, total: targets.length };

				// Sequential, with a breath between requests: this is a download tool,
				// not a way to hammer someone's server.
				if (index < targets.length - 1) await new Promise((r) => setTimeout(r, 120));
			}

			results = collected;
			failures = missed;

			if (collected.length === 0 && missed.length > 0) problem = missed[0].reason;
		} finally {
			busy = false;
			progress = null;
		}
	}

	function save(blob: Blob, filename: string) {
		const objectUrl = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = objectUrl;
		link.download = filename;
		link.click();
		setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
	}

	async function saveAll() {
		const names = uniqueNames(results.map((result) => result.name));
		const entries: ZipEntry[] = [];

		for (const [index, result] of results.entries()) {
			entries.push({ name: names[index], data: new Uint8Array(await result.blob.arrayBuffer()) });
		}

		save(createZip(entries), 'webtools-downloads.zip');
	}

	$effect(() => () => releaseAll());

	const totalSize = $derived(results.reduce((sum, result) => sum + result.size, 0));

	function kindOf(type: string) {
		if (type.startsWith('image/')) return 'image';
		if (type.startsWith('audio/')) return 'audio';
		if (type.startsWith('video/')) return 'video';
		return 'other';
	}
</script>

<div class="tool">
	<p class="notice">{t('toolUi.corsExplainer')}</p>

	<form onsubmit={grab}>
		<label for="media-url">{usePattern ? t('toolUi.urlPattern') : t('toolUi.directUrl')}</label>
		<div class="row">
			<input
				id="media-url"
				type="text"
				bind:value={url}
				placeholder={usePattern
					? 'https://example.com/podcast-ep-[1-19].mp3'
					: 'https://example.com/clip.mp3'}
				spellcheck="false"
				autocomplete="off"
			/>
			<button type="submit" class="primary" disabled={busy || url.trim() === '' || !!patternError}>
				{busy ? t('ui.working') : t('toolUi.fetch')}
			</button>
		</div>

		<label class="check">
			<input type="checkbox" bind:checked={usePattern} />
			{t('toolUi.usePattern')}
		</label>

		{#if usePattern}
			<div class="pattern-help">
				<p>{t('toolUi.patternHelp')}</p>
				<p class="caveat">{t('toolUi.patternNotRegex')}</p>

				{#if patternError}
					<p class="pattern-error" role="alert">{patternError}</p>
				{:else if expansion && expansion.urls.length > 0}
					<p class="pattern-count" aria-live="polite">
						{t('toolUi.patternCount', { count: expansion.total })}
						{#if expansion.truncated}
							· {t('toolUi.patternCapped', { max: MAX_URLS })}
						{/if}
					</p>
					<ul class="sample">
						{#each expansion.urls.slice(0, 3) as candidate (candidate)}
							<li>{candidate}</li>
						{/each}
						{#if expansion.urls.length > 3}
							<li class="ellipsis">… {expansion.urls.at(-1)}</li>
						{/if}
					</ul>
				{/if}
			</div>
		{/if}
	</form>

	{#if progress}
		<p class="progress" aria-live="polite">
			{t('editor.exporting', { done: progress.done, total: progress.total })}
		</p>
	{/if}

	{#if problem}
		<p class="problem" role="alert">{problem}</p>
	{/if}

	{#if results.length > 0}
		<div class="summary">
			<p>
				{t('toolUi.fetchedCount', { count: results.length })} ·
				{formatBytes(totalSize, BCP47[locale])}
				{#if failures.length > 0}
					· {t('toolUi.fetchFailedCount', { count: failures.length })}
				{/if}
			</p>
			{#if results.length > 1}
				<button type="button" class="primary" onclick={saveAll}>
					{t('toolUi.downloadAllZip', { count: results.length })}
				</button>
			{/if}
		</div>

		<ul class="results">
			{#each results as result (result.url)}
				{@const kind = kindOf(result.type)}
				<li>
					<div class="meta">
						<span class="name">{result.name}</span>
						<span class="detail">{result.type} · {formatBytes(result.size, BCP47[locale])}</span>
					</div>

					{#if kind === 'image'}
						<img src={result.objectUrl} alt={result.name} />
					{:else if kind === 'audio'}
						<!-- svelte-ignore a11y_media_has_caption -->
						<audio src={result.objectUrl} controls></audio>
					{:else if kind === 'video'}
						<!-- svelte-ignore a11y_media_has_caption -->
						<video src={result.objectUrl} controls></video>
					{/if}

					<button type="button" onclick={() => save(result.blob, result.name)}>
						{t('ui.download')}
					</button>
				</li>
			{/each}
		</ul>
	{/if}

	{#if failures.length > 0 && results.length > 0}
		<details class="failures">
			<summary>{t('toolUi.fetchFailedCount', { count: failures.length })}</summary>
			<ul>
				{#each failures as failure (failure.url)}
					<li><code>{failure.url}</code> — {failure.reason}</li>
				{/each}
			</ul>
		</details>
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
		border-left: 3px solid var(--accent-amber);
		font-size: var(--step-small);
		color: var(--text-muted);
		max-width: 46rem;
	}

	form {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
	}

	label {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	input[type='text'] {
		flex: 1;
		min-width: 16rem;
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 2) calc(var(--unit) * 3);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text);
	}

	.check {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
		text-transform: none;
		letter-spacing: normal;
		color: var(--text);
	}

	.pattern-help {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit) * 2);
		max-width: 46rem;
	}

	.pattern-help p {
		margin: 0;
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.caveat {
		border-left: 2px solid var(--rule);
		padding-left: calc(var(--unit) * 3);
	}

	.pattern-count {
		font-family: var(--font-mono);
		color: var(--text) !important;
	}

	.pattern-error {
		color: var(--accent-crimson) !important;
	}

	.sample {
		list-style: none;
		margin: 0;
		padding: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.sample li {
		overflow-wrap: anywhere;
	}

	.ellipsis {
		opacity: 0.8;
	}

	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 2) calc(var(--unit) * 4);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button.primary {
		background: var(--accent-cobalt);
		color: var(--on-accent);
		border-color: var(--accent-cobalt);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	.progress,
	.problem {
		margin: 0;
		padding: calc(var(--unit) * 3);
		max-width: 46rem;
	}

	.progress {
		background: var(--surface);
		font-family: var(--font-mono);
		font-size: var(--step-small);
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
	}

	.summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--gutter);
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.summary p {
		margin: 0;
		font-size: var(--step-small);
	}

	.results {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1px;
	}

	.results li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--gutter);
		background: var(--surface);
		padding: calc(var(--unit) * 3);
	}

	.meta {
		flex: 1;
		min-width: 12rem;
		display: flex;
		flex-direction: column;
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

	.results img,
	.results video {
		max-width: 12rem;
		max-height: 8rem;
	}

	.results audio {
		width: min(100%, 20rem);
	}

	.failures {
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.failures summary {
		cursor: pointer;
	}

	.failures ul {
		margin: calc(var(--unit) * 2) 0 0;
		padding-left: calc(var(--unit) * 5);
	}

	.failures code {
		font-family: var(--font-mono);
		overflow-wrap: anywhere;
	}
</style>
