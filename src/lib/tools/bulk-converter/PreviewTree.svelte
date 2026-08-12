<script lang="ts">
	import type { Translate } from '$lib/i18n';
	import type { TreeNode } from './engine';
	import Self from './PreviewTree.svelte';

	interface Props {
		t: Translate;
		node: TreeNode;
		depth?: number;
	}

	let { t, node, depth = 0 }: Props = $props();

	const isFolder = $derived(!node.output && !node.existing);
</script>

<li class:folder={isFolder} class:added={!!node.output} style="--depth: {depth}">
	<span class="row">
		<span class="glyph" aria-hidden="true">{isFolder ? '▸' : node.output ? '+' : '·'}</span>
		<span class="name">{node.name}</span>

		{#if node.output}
			<span class="tag">
				{node.output.action.toUpperCase()}
				{#if node.output.inputs.length > 1}
					· {t('toolUi.bulkFromFiles', { count: node.output.inputs.length })}
				{/if}
			</span>
			<span class="visually-hidden">— {t('toolUi.bulkWillBeCreated')}</span>
		{/if}
	</span>

	{#if node.children.length > 0}
		<ul>
			{#each node.children as child (child.path + (child.output ? ':out' : ''))}
				<Self {t} node={child} depth={depth + 1} />
			{/each}
		</ul>
	{/if}
</li>

<style>
	li {
		list-style: none;
	}

	ul {
		margin: 0;
		padding: 0;
	}

	.row {
		display: flex;
		align-items: baseline;
		gap: calc(var(--unit) * 2);
		padding: 1px 0 1px calc(var(--depth) * 1.25rem);
		font-family: var(--font-mono);
		font-size: var(--step-small);
	}

	.glyph {
		width: 1em;
		color: var(--text-muted);
	}

	.folder > .row .name {
		color: var(--text);
	}

	li:not(.folder) > .row .name {
		color: var(--text-muted);
	}

	/* New files are marked with a "+" as well as the tint, so the preview still
	   reads correctly without colour (WCAG 1.4.1). */
	.added > .row {
		background: color-mix(in oklab, var(--accent-green) 16%, transparent);
	}

	.added > .row .name,
	.added > .row .glyph {
		color: var(--text);
		font-weight: 600;
	}

	.tag {
		font-size: 0.6875rem;
		letter-spacing: 0.06em;
		color: var(--text-muted);
		border: 1px solid var(--rule);
		padding: 0 4px;
	}
</style>
