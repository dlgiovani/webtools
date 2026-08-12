<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { ENDONYM, LOCALES, LOCALE_COOKIE, type Locale } from '$lib/i18n/locales';
	import type { Translate } from '$lib/i18n';

	interface Props {
		locale: Locale;
		t: Translate;
	}

	let { locale, t }: Props = $props();

	/** The current path with its locale segment removed, so a switch stays on the same page. */
	const pathWithoutLocale = $derived(
		page.url.pathname.replace(/^\/[^/]+/, '') || ''
	);

	function choose(event: Event) {
		const next = (event.currentTarget as HTMLSelectElement).value as Locale;

		// The cookie is what SSR reads; localStorage is kept in step as the durable record.
		document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
		try {
			localStorage.setItem(LOCALE_COOKIE, next);
		} catch {
			// Private-mode storage refusal is not worth failing a language switch over.
		}

		goto(`/${next}${pathWithoutLocale}${page.url.search}`, { invalidateAll: true });
	}
</script>

<div class="picker">
	<label class="visually-hidden" for="locale-picker">{t('nav.changeLanguage')}</label>
	<select id="locale-picker" value={locale} onchange={choose}>
		{#each LOCALES as option (option)}
			<option value={option}>{ENDONYM[option]}</option>
		{/each}
	</select>
</div>

<style>
	.picker {
		display: flex;
	}

	select {
		background: transparent;
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-size: var(--step-small);
		cursor: pointer;
	}

	select:hover {
		border-color: var(--text);
	}
</style>
