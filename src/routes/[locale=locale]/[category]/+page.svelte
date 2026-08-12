<script lang="ts">
	import Tile from '$lib/components/Tile.svelte';
	import { localizePath } from '$lib/i18n';
	import { categoryKey, toolKey } from '$lib/tools/registry';

	let { data } = $props();

	const t = $derived(data.t);
	const locale = $derived(data.locale);
	const category = $derived(data.category);
</script>

<svelte:head>
	<title>{t(categoryKey.name(category.id))} — {t('site.name')}</title>
	<meta name="description" content={t(categoryKey.description(category.id))} />
</svelte:head>

<nav aria-label="Breadcrumb" class="crumbs">
	<a href={localizePath(locale)}>{t('nav.home')}</a>
</nav>

<h1 class="panorama">{t(categoryKey.name(category.id))}</h1>
<p class="intro">{t(categoryKey.description(category.id))}</p>

<div class="tile-grid">
	{#each data.tools as tool, index (tool.id)}
		<Tile
			href={localizePath(locale, `/${category.id}/${tool.id}`)}
			title={t(toolKey.name(tool.id))}
			description={t(toolKey.description(tool.id))}
			accent={tool.accent}
			icon={tool.icon}
			size={index === 0 ? 'wide' : 'small'}
			badge={tool.status === 'planned' ? t('ui.comingSoon') : undefined}
		/>
	{/each}
</div>

<style>
	.crumbs {
		margin-bottom: calc(var(--unit) * 3);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.intro {
		max-width: 42rem;
		margin: 0 0 calc(var(--unit) * 10);
		font-size: var(--step-head);
		font-weight: 300;
		color: var(--text-muted);
	}

</style>
