<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import type { Translate } from '$lib/i18n';
	import {
		contrastRatio,
		formatHsl,
		formatOklch,
		formatRgb,
		parseColour,
		rgbToHsl,
		rgbToOklch,
		toHex,
		wcagLevel,
		type Rgb
	} from './colour';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	let foreground = $state('#1e5fa8');
	let background = $state('#ffffff');

	const fg = $derived(parseColour(foreground));
	const bg = $derived(parseColour(background));

	const ratio = $derived(fg && bg ? contrastRatio(fg, bg) : null);
	const level = $derived(ratio === null ? null : wcagLevel(ratio));

	function rows(colour: Rgb) {
		return [
			{ label: 'HEX', value: toHex(colour) },
			{ label: 'RGB', value: formatRgb(colour) },
			{ label: 'HSL', value: formatHsl(rgbToHsl(colour)) },
			{ label: 'OKLCH', value: formatOklch(rgbToOklch(colour)) }
		];
	}

	/* WCAG 1.4.3: normal text needs 4.5:1, large text 3:1; 1.4.6 raises those to 7 and 4.5. */
	const checks = $derived(
		ratio === null
			? []
			: [
					{ label: t('toolUi.normalTextAa'), pass: ratio >= 4.5 },
					{ label: t('toolUi.largeTextAa'), pass: ratio >= 3 },
					{ label: t('toolUi.normalTextAaa'), pass: ratio >= 7 },
					{ label: t('toolUi.largeTextAaa'), pass: ratio >= 4.5 }
				]
	);
</script>

<div class="tool">
	<div class="inputs">
		<label>
			{t('toolUi.foreground')}
			<span class="entry">
				<input type="color" value={fg ? toHex(fg) : '#000000'} oninput={(e) => (foreground = e.currentTarget.value)} />
				<input type="text" bind:value={foreground} spellcheck="false" />
			</span>
		</label>

		<label>
			{t('toolUi.background')}
			<span class="entry">
				<input type="color" value={bg ? toHex(bg) : '#ffffff'} oninput={(e) => (background = e.currentTarget.value)} />
				<input type="text" bind:value={background} spellcheck="false" />
			</span>
		</label>
	</div>

	{#if fg && bg}
		<div
			class="preview"
			style="background: {toHex(bg)}; color: {toHex(fg)}"
		>
			<p class="big">{t('toolUi.sampleLarge')}</p>
			<p class="small">{t('toolUi.sampleNormal')}</p>
		</div>

		<div class="contrast">
			<p class="ratio">
				<strong>{ratio!.toFixed(2)}:1</strong>
				<span class="badge" class:fail={level === 'Fail'}>{level}</span>
			</p>
			<ul class="checks">
				{#each checks as check (check.label)}
					<li class:pass={check.pass}>
						<span class="mark" aria-hidden="true">{check.pass ? '✓' : '✗'}</span>
						{check.label}
						<span class="visually-hidden">— {check.pass ? t('toolUi.passes') : t('toolUi.fails')}</span>
					</li>
				{/each}
			</ul>
		</div>

		<div class="tables">
			{#each [{ title: t('toolUi.foreground'), colour: fg }, { title: t('toolUi.background'), colour: bg }] as entry (entry.title)}
				<div class="table">
					<h3>{entry.title}</h3>
					{#each rows(entry.colour) as row (row.label)}
						<div class="row">
							<span class="key">{row.label}</span>
							<code>{row.value}</code>
							<CopyButton {t} value={row.value} />
						</div>
					{/each}
				</div>
			{/each}
		</div>
	{:else}
		<p class="problem" role="alert">{t('toolUi.invalidColour')}</p>
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.inputs {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 4);
	}

	label {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.entry {
		display: flex;
		gap: calc(var(--unit));
	}

	input[type='color'] {
		width: 44px;
		height: 38px;
		padding: 0;
		border: 1px solid var(--rule);
		background: none;
		cursor: pointer;
	}

	input[type='text'] {
		width: 12rem;
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		text-transform: none;
		letter-spacing: normal;
		color: var(--text);
	}

	.preview {
		padding: calc(var(--unit) * 6);
		border: 1px solid var(--rule);
	}

	.preview p {
		margin: 0;
	}

	.big {
		font-size: 1.75rem;
		font-weight: 300;
	}

	.small {
		font-size: 1rem;
		margin-top: calc(var(--unit) * 2) !important;
	}

	.contrast {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--unit) * 6);
		padding: calc(var(--unit) * 4);
		background: var(--surface);
	}

	.ratio {
		display: flex;
		align-items: center;
		gap: calc(var(--unit) * 3);
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-head);
	}

	.badge {
		font-size: var(--step-small);
		font-family: var(--font-sans);
		background: var(--accent-green);
		color: var(--on-accent);
		padding: 2px 8px;
	}

	.badge.fail {
		background: var(--accent-crimson);
	}

	.checks {
		display: grid;
		grid-template-columns: repeat(2, auto);
		gap: calc(var(--unit)) calc(var(--unit) * 4);
		list-style: none;
		margin: 0;
		padding: 0;
		font-size: var(--step-small);
	}

	/* The tick/cross carries the meaning, so colour is never the only signal. */
	.checks li {
		color: var(--text-muted);
	}

	.checks li.pass {
		color: var(--text);
	}

	.mark {
		display: inline-block;
		width: 1.2em;
		font-weight: 700;
	}

	.tables {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gutter);
	}

	@media (max-width: 50rem) {
		.tables {
			grid-template-columns: 1fr;
		}
	}

	.table {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	h3 {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		margin-bottom: calc(var(--unit) * 3);
	}

	.row {
		display: grid;
		grid-template-columns: 4rem 1fr auto;
		align-items: center;
		gap: calc(var(--unit) * 2);
		padding: calc(var(--unit)) 0;
	}

	.key {
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	code {
		font-family: var(--font-mono);
		font-size: var(--step-small);
		overflow-wrap: anywhere;
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}
</style>
