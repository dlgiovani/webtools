<script lang="ts" module>
	import type { IconName } from '$lib/tools/registry';

	/* Monoline geometry on a 24×24 grid — Metro icons are drawn, not filled. */
	const PATHS: Record<IconName, string> = {
		image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6',
		convert: 'M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4',
		stack: 'M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16.5l9 5 9-5',
		wave: 'M2 12h2M6 7v10M10 4v16M14 8v8M18 5v14M22 12h0',
		document: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',
		text: 'M5 4h14M5 4v2M12 4v16M9 20h6M5 10h5M19 10h-5',
		table: 'M3 5h18v14H3zM3 10h18M3 15h18M9 5v14M15 5v14',
		calculator: 'M5 3h14v18H5zM8 7h8M8 12h2M12 12h2M16 12h0M8 16h2M12 16h2M16 16h0',
		download: 'M12 3v12M7 11l5 5 5-5M4 20h16',
		hash: 'M9 3L7 21M17 3l-2 18M4 8h16M3 15h16',
		code: 'M9 6l-6 6 6 6M15 6l6 6-6 6',
		grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
		palette: 'M12 3a9 9 0 100 18h2a3 3 0 003-3 3 3 0 013-3 4 4 0 000-8zM7 10h0M11 7h0M16 9h0',
		diff: 'M6 3v18M18 3v18M4 8h4M4 16h4M14 12h8M18 8v8',
		tag: 'M3 12V4h8l9 9-8 8zM7.5 7.5h0'
	};
</script>

<script lang="ts">
	interface Props {
		name: IconName;
		size?: number;
	}

	let { name, size = 24 }: Props = $props();
</script>

<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.5"
	stroke-linecap="square"
	stroke-linejoin="miter"
	aria-hidden="true"
	focusable="false"
>
	<path d={PATHS[name]} />
</svg>
