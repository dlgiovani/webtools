<script lang="ts">
	import type { Component } from 'svelte';
	import Example from '$lib/components/Example.svelte';
	import { localizePath, type Translate } from '$lib/i18n';
	import type { Locale } from '$lib/i18n/locales';
	import { categoryKey, toolKey } from '$lib/tools/registry';

	let { data } = $props();

	const t = $derived(data.t);
	const locale = $derived(data.locale);
	const tool = $derived(data.tool);
	const category = $derived(data.category);

	/* Each tool is loaded on demand, so a page never ships another tool's bundle. */
	const LOADERS: Record<string, () => Promise<{ default: Component<{ t: Translate; locale: Locale }> }>> = {
		'image-editor': () => import('$lib/tools/image-editor/ImageEditor.svelte'),
		'data-converter': () => import('$lib/tools/data-converter/DataConverter.svelte'),
		'text-diff': () => import('$lib/tools/text-diff/TextDiff.svelte'),
		'hash-generator': () => import('$lib/tools/hash-generator/HashGenerator.svelte'),
		'base64-converter': () => import('$lib/tools/base64-converter/Base64Converter.svelte'),
		'colour-converter': () => import('$lib/tools/colour-converter/ColourConverter.svelte'),
		'qr-code': () => import('$lib/tools/qr-code/QrCode.svelte'),
		calculator: () => import('$lib/tools/calculator/Calculator.svelte'),
		'media-fetch': () => import('$lib/tools/media-fetch/MediaFetch.svelte'),
		'exif-viewer': () => import('$lib/tools/exif-viewer/ExifViewer.svelte'),
		'audio-editor': () => import('$lib/tools/audio-editor/AudioEditor.svelte'),
		'bulk-converter': () => import('$lib/tools/bulk-converter/BulkConverter.svelte'),
		'file-converter': () => import('$lib/tools/file-converter/FileConverter.svelte'),
		'pdf-studio': () => import('$lib/tools/pdf-studio/PdfStudio.svelte'),
		'document-converter': () => import('$lib/tools/document-converter/DocumentConverter.svelte')
	};

	const widget = $derived(LOADERS[tool.id]?.() ?? null);
</script>

<svelte:head>
	<title>{t(toolKey.name(tool.id))} — {t('site.name')}</title>
	<meta name="description" content={t(toolKey.description(tool.id))} />
</svelte:head>

<nav aria-label="Breadcrumb" class="crumbs">
	<a href={localizePath(locale)}>{t('nav.home')}</a>
	<span aria-hidden="true">/</span>
	<a href={localizePath(locale, `/${category.id}`)}>{t(categoryKey.name(category.id))}</a>
</nav>

<header class="tool-head" style="--tool-accent: var(--accent-{tool.accent})">
	<h1>{t(toolKey.name(tool.id))}</h1>
	<p class="description">{t(toolKey.description(tool.id))}</p>
	<p class="privacy">{t('privacy.badge')}</p>
</header>

<Example {t} input={t(toolKey.exampleInput(tool.id))} output={t(toolKey.exampleOutput(tool.id))} />

<!-- The slot keeps its height while the tool is still loading, so the page does not
     jump when the chunk arrives. -->
<div class="tool-slot">
	{#if widget}
		{#await widget}
			<p class="status">{t('ui.loading')}</p>
		{:then module}
			{@const Widget = module.default}
			<Widget {t} {locale} />
		{:catch}
			<p class="status">{t('ui.error')}</p>
		{/await}
	{:else}
		<section class="placeholder">
			<h2>{t('ui.comingSoon')}</h2>
			<p>{t('ui.comingSoonBody')}</p>
		</section>
	{/if}
</div>

<style>
	.crumbs {
		display: flex;
		gap: calc(var(--unit) * 2);
		margin-bottom: calc(var(--unit) * 3);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.tool-head {
		/* A colour rule instead of a coloured block: keeps long headings readable. */
		border-left: calc(var(--unit)) solid var(--tool-accent);
		padding-left: calc(var(--unit) * 4);
	}

	.tool-head h1 {
		font-size: var(--step-title);
		text-transform: lowercase;
	}

	.description {
		max-width: 42rem;
		margin: calc(var(--unit) * 2) 0 0;
		color: var(--text-muted);
	}

	.privacy {
		display: inline-block;
		margin: calc(var(--unit) * 3) 0 0;
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		border: 1px solid var(--rule);
		padding: 2px 6px;
	}

	.tool-slot {
		min-height: 30rem;
	}

	.status,
	.placeholder {
		background: var(--surface);
		padding: calc(var(--unit) * 6);
	}

	.placeholder h2 {
		font-size: var(--step-head);
		text-transform: lowercase;
	}

	.placeholder p {
		margin: calc(var(--unit) * 2) 0 0;
		color: var(--text-muted);
		max-width: 42rem;
	}
</style>
