<script lang="ts">
	import LocalePicker from '$lib/components/LocalePicker.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { localizePath, BCP47, LOCALES } from '$lib/i18n';
	import { page } from '$app/state';

	let { data, children } = $props();

	const t = $derived(data.t);
	const locale = $derived(data.locale);

	/** Path minus the locale segment — the basis for every `hreflang` alternate. */
	const bare = $derived(page.url.pathname.replace(/^\/[^/]+/, ''));

	/* hreflang has to be fully qualified; a relative href is ignored by crawlers. */
	const alternates = $derived(
		LOCALES.map((code) => ({
			code,
			tag: BCP47[code],
			href: new URL(`/${code}${bare}`, page.url.origin).href
		}))
	);
</script>

<svelte:head>
	{#each alternates as alternate (alternate.code)}
		<link rel="alternate" hreflang={alternate.tag} href={alternate.href} />
	{/each}
	<link rel="alternate" hreflang="x-default" href={new URL(`/en-gb${bare}`, page.url.origin).href} />
	<link rel="canonical" href={new URL(`/${locale}${bare}`, page.url.origin).href} />
</svelte:head>

<a class="skip-link" href="#main">{t('site.skipToContent')}</a>

<div class="shell">
	<header>
		<a class="wordmark" href={localizePath(locale)}>{t('site.name')}</a>

		<div class="settings">
			<ThemeToggle theme={data.theme} {t} />
			<LocalePicker {locale} {t} />
		</div>
	</header>

	<main id="main" tabindex="-1">
		{@render children()}
	</main>

	<footer>
		<p>{t('site.description')}</p>
	</footer>
</div>

<style>
	.shell {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		/* Metro crops content at the left edge with a generous, consistent margin. */
		padding: calc(var(--unit) * 5) var(--gutter) 0;
		max-width: 76rem;
		margin: 0 auto;
	}

	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 3);
		margin-bottom: calc(var(--unit) * 8);
	}

	.wordmark {
		font-size: var(--step-head);
		font-weight: 300;
		text-transform: lowercase;
		text-decoration: none;
		color: var(--text-muted);
	}

	.wordmark:hover {
		color: var(--text);
	}

	.settings {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 2);
	}

	main {
		flex: 1;
	}

	main:focus {
		outline: none;
	}

	footer {
		margin-top: calc(var(--unit) * 16);
		padding: calc(var(--unit) * 5) 0;
		border-top: 1px solid var(--rule);
		color: var(--text-muted);
		font-size: var(--step-small);
		max-width: 46rem;
	}

	footer p {
		margin: 0;
	}
</style>
