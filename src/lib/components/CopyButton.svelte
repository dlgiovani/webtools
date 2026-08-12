<script lang="ts">
	import type { Translate } from '$lib/i18n';

	interface Props {
		t: Translate;
		value: string;
	}

	let { t, value }: Props = $props();

	let copied = $state(false);
	let timer: ReturnType<typeof setTimeout> | null = null;

	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			copied = true;
			if (timer) clearTimeout(timer);
			timer = setTimeout(() => (copied = false), 1600);
		} catch {
			// Clipboard permission can be refused; the text stays selectable regardless.
		}
	}

	$effect(() => () => {
		if (timer) clearTimeout(timer);
	});
</script>

<button type="button" onclick={copy} disabled={!value}>
	{copied ? t('toolUi.copied') : t('toolUi.copy')}
</button>

<style>
	button {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 3);
		font-size: var(--step-small);
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		border-color: var(--text);
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}
</style>
