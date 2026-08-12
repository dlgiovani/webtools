<script lang="ts">
	import type { Translate } from '$lib/i18n';

	interface Props {
		t: Translate;
		input: string;
		output: string;
	}

	let { t, input, output }: Props = $props();
</script>

<section class="example" aria-labelledby="example-heading">
	<h2 id="example-heading">{t('ui.example')}</h2>

	<div class="panels">
		<div class="panel">
			<p class="label">{t('ui.exampleInput')}</p>
			<p class="value">{input}</p>
		</div>

		<p class="arrow" aria-hidden="true">→</p>

		<div class="panel">
			<p class="label">{t('ui.exampleOutput')}</p>
			<p class="value">{output}</p>
		</div>
	</div>
</section>

<style>
	.example {
		margin: calc(var(--unit) * 10) 0;
	}

	h2 {
		font-size: var(--step-head);
		text-transform: lowercase;
		margin-bottom: calc(var(--unit) * 3);
	}

	.panels {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: stretch;
		gap: var(--gutter);
	}

	.panel {
		background: var(--surface);
		padding: calc(var(--unit) * 4);
	}

	.label {
		margin: 0 0 calc(var(--unit) * 2);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.value {
		margin: 0;
		font-family: var(--font-mono);
		font-size: var(--step-small);
		line-height: 1.6;
	}

	.arrow {
		align-self: center;
		margin: 0;
		font-size: var(--step-title);
		color: var(--text-muted);
	}

	/* Stacked on narrow screens, with the arrow turned to point downward. */
	@media (max-width: 40rem) {
		.panels {
			grid-template-columns: 1fr;
		}

		.arrow {
			justify-self: center;
			rotate: 90deg;
		}
	}
</style>
