<script lang="ts">
	import Tile from '$lib/components/Tile.svelte';
	import { localizePath } from '$lib/i18n';
	import {
		CATEGORIES,
		categoryKey,
		toolKey,
		toolsInCategory,
		TOOLS
	} from '$lib/tools/registry';

	let { data } = $props();

	const t = $derived(data.t);
	const locale = $derived(data.locale);
</script>

<svelte:head>
	<title>{t('site.name')} — {t('site.tagline')}</title>
	<meta name="description" content={t('site.description')} />
</svelte:head>

<h1 class="panorama">{t('home.heading')}</h1>
<p class="intro">{t('home.intro')}</p>

{#each CATEGORIES as category (category.id)}
	{@const tools = toolsInCategory(category.id)}
	<section aria-labelledby="cat-{category.id}">
		<div class="section-head">
			<h2 id="cat-{category.id}">{t(categoryKey.name(category.id))}</h2>
			<p>{t(categoryKey.description(category.id))}</p>
		</div>

		<div class="tile-grid">
			{#each tools as tool, index (tool.id)}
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
	</section>
{/each}

<p class="count">{t('home.toolCount', { count: TOOLS.length })}</p>

<style>
	.intro {
		max-width: 42rem;
		margin: 0 0 calc(var(--unit) * 12);
		font-size: var(--step-head);
		font-weight: 300;
		color: var(--text-muted);
	}

	section {
		margin-bottom: calc(var(--unit) * 14);
	}

	.section-head {
		margin-bottom: calc(var(--unit) * 4);
	}

	.section-head h2 {
		font-size: var(--step-title);
		text-transform: lowercase;
	}

	.section-head p {
		margin: calc(var(--unit)) 0 0;
		color: var(--text-muted);
		font-size: var(--step-small);
	}

	.count {
		color: var(--text-muted);
		font-size: var(--step-small);
	}
</style>
