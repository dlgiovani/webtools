<script lang="ts">
	import Icon from './Icon.svelte';
	import type { Accent, IconName } from '$lib/tools/registry';

	interface Props {
		href: string;
		title: string;
		description?: string;
		accent: Accent;
		icon: IconName;
		/** `wide` spans two columns — used to lead a section, as Metro start screens do. */
		size?: 'small' | 'wide';
		badge?: string;
	}

	let { href, title, description, accent, icon, size = 'small', badge }: Props = $props();
</script>

<a class="tile {size}" {href} style="--tile-accent: var(--accent-{accent})">
	<span class="glyph"><Icon name={icon} size={size === 'wide' ? 32 : 28} /></span>

	<span class="body">
		<span class="title">{title}</span>
		{#if description && size === 'wide'}
			<span class="description">{description}</span>
		{/if}
	</span>

	{#if badge}
		<span class="badge">{badge}</span>
	{/if}
</a>

<style>
	.tile {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: calc(var(--unit) * 2);
		padding: calc(var(--unit) * 3);
		min-height: var(--tile-sm);
		background: var(--tile-accent);
		color: var(--on-accent);
		text-decoration: none;
		/* Metro tiles are rectangles. No radius, no shadow, no border. */
		border: 0;
		transition:
			transform var(--dur) var(--ease),
			filter var(--dur) var(--ease);
	}

	.tile.wide {
		grid-column: span 2;
	}

	/* The Lumia press effect: the tile tilts into the screen rather than lifting off it. */
	.tile:active {
		transform: scale(0.96);
	}

	.tile:hover {
		filter: brightness(1.15);
	}

	.glyph {
		display: block;
		opacity: 0.9;
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
	}

	.title {
		font-size: var(--step-head);
		font-weight: 300;
		line-height: 1.2;
	}

	.description {
		font-size: var(--step-small);
		line-height: 1.4;
		/* Kept at full opacity: dimming white on these fills would drop below 4.5:1. */
		opacity: 1;
	}

	.badge {
		position: absolute;
		top: calc(var(--unit) * 2);
		right: calc(var(--unit) * 2);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 2px 6px;
		border: 1px solid currentColor;
	}

	@media (max-width: 26rem) {
		.tile.wide {
			grid-column: span 2;
		}
	}
</style>
