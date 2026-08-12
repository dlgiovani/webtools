<script lang="ts">
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';
	import { diffLines } from './diff';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	let left = $state('server:\n  host: localhost\n  port: 8080\ndebug: false');
	let right = $state('server:\n  host: 0.0.0.0\n  port: 8080\n  tls: true\ndebug: false');

	const result = $derived(diffLines(left, right));
	const identical = $derived(result.added === 0 && result.removed === 0);

	const MARK: Record<string, string> = { equal: ' ', add: '+', remove: '−' };
</script>

<div class="tool">
	<div class="panes">
		<TextArea label={t('toolUi.original')} bind:value={left} rows={10} />
		<TextArea label={t('toolUi.changed')} bind:value={right} rows={10} />
	</div>

	<p class="summary" aria-live="polite">
		{#if identical}
			{t('toolUi.identical')}
		{:else}
			<span class="added">{t('toolUi.addedCount', { count: result.added })}</span>
			<span class="removed">{t('toolUi.removedCount', { count: result.removed })}</span>
		{/if}
		{#if result.approximate}
			<span class="warn">{t('toolUi.approximate')}</span>
		{/if}
	</p>

	{#if !identical}
		<div class="diff">
			<table>
				<caption class="visually-hidden">{t('tools.text-diff.name')}</caption>
				<thead>
					<tr>
						<th scope="col">{t('toolUi.original')}</th>
						<th scope="col">{t('toolUi.changed')}</th>
						<th scope="col">{t('toolUi.line')}</th>
					</tr>
				</thead>
				<tbody>
					{#each result.lines as line, index (index)}
						<tr class={line.type}>
							<td class="num">{line.left ?? ''}</td>
							<td class="num">{line.right ?? ''}</td>
							<td class="text"><span class="mark" aria-hidden="true">{MARK[line.type]}</span>{line.text}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.panes {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--gutter);
	}

	@media (max-width: 50rem) {
		.panes {
			grid-template-columns: 1fr;
		}
	}

	.summary {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--unit) * 4);
		margin: 0;
		font-size: var(--step-small);
	}

	.added {
		color: var(--accent-green);
	}

	.removed {
		color: var(--accent-crimson);
	}

	.warn {
		color: var(--accent-orange);
	}

	.diff {
		overflow-x: auto;
		border: 1px solid var(--rule);
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-family: var(--font-mono);
		font-size: var(--step-small);
	}

	th {
		text-align: left;
		padding: calc(var(--unit) * 2);
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		border-bottom: 1px solid var(--rule);
		font-weight: 400;
	}

	td {
		padding: 1px calc(var(--unit) * 2);
		vertical-align: top;
	}

	.num {
		width: 1%;
		white-space: nowrap;
		color: var(--text-muted);
		text-align: right;
		user-select: none;
	}

	.text {
		white-space: pre-wrap;
		word-break: break-word;
	}

	.mark {
		display: inline-block;
		width: 1.2em;
		user-select: none;
	}

	/* Colour is doubled with a +/− marker so the diff survives a monochrome print
	   and does not rely on hue alone (WCAG 1.4.1). */
	tr.add {
		background: color-mix(in oklab, var(--accent-green) 18%, transparent);
	}

	tr.remove {
		background: color-mix(in oklab, var(--accent-crimson) 18%, transparent);
	}
</style>
