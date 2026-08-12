<script lang="ts">
	import { THEMES, THEME_COOKIE, type Theme } from '$lib/theme';
	import type { Translate } from '$lib/i18n';

	interface Props {
		theme: Theme;
		t: Translate;
	}

	let { theme, t }: Props = $props();

	/* The server-rendered prop is the source of truth until the visitor picks something;
	   after that the local override wins, with no mount-time snapshot to drift out of date. */
	let override = $state<Theme | null>(null);
	const current = $derived(override ?? theme);

	const LABELS: Record<Theme, Parameters<Translate>[0]> = {
		system: 'nav.themeSystem',
		light: 'nav.themeLight',
		dark: 'nav.themeDark'
	};

	function apply(next: Theme) {
		override = next;
		document.documentElement.dataset.theme = next;
		document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
		try {
			localStorage.setItem(THEME_COOKIE, next);
		} catch {
			// Ignore: the cookie already carries the preference.
		}
	}
</script>

<fieldset class="toggle">
	<legend class="visually-hidden">{t('nav.theme')}</legend>
	{#each THEMES as option (option)}
		<label class="option" class:selected={current === option}>
			<input
				type="radio"
				name="theme"
				value={option}
				checked={current === option}
				onchange={() => apply(option)}
				class="visually-hidden"
			/>
			{t(LABELS[option])}
		</label>
	{/each}
</fieldset>

<style>
	.toggle {
		display: flex;
		margin: 0;
		padding: 0;
		border: 1px solid var(--rule);
	}

	.option {
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-size: var(--step-small);
		cursor: pointer;
		color: var(--text-muted);
	}

	.option + .option {
		border-left: 1px solid var(--rule);
	}

	.option.selected {
		background: var(--text);
		color: var(--bg);
	}

	/* The input is visually hidden, so focus has to be drawn on its label instead. */
	.option:has(:focus-visible) {
		outline: 3px solid var(--focus);
		outline-offset: 2px;
	}
</style>
