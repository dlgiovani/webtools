<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import TextArea from '$lib/components/TextArea.svelte';
	import type { Translate } from '$lib/i18n';
	import { FORMATS, detectFormat, parseData, serialiseData, type DataFormat } from './formats';

	interface Props {
		t: Translate;
	}

	let { t }: Props = $props();

	const SAMPLE = 'name,role,city\nAda,Engineer,London\nGrace,Rear Admiral,Arlington';

	let source = $state(SAMPLE);
	let from = $state<DataFormat | 'auto'>('auto');
	let to = $state<DataFormat>('json');

	const resolvedFrom = $derived<DataFormat>(from === 'auto' ? detectFormat(source) : from);

	const result = $derived.by(() => {
		if (source.trim() === '') return { text: '', error: null as string | null };
		try {
			return { text: serialiseData(parseData(source, resolvedFrom), to), error: null };
		} catch (cause) {
			return { text: '', error: cause instanceof Error ? cause.message : String(cause) };
		}
	});

	/** Sends the converted text back round as the new input, for chained conversions. */
	function swap() {
		if (result.error || !result.text) return;
		source = result.text;
		from = to;
		to = resolvedFrom;
	}
</script>

<div class="tool">
	<div class="controls">
		<label>
			{t('toolUi.from')}
			<select bind:value={from}>
				<option value="auto">{t('toolUi.auto')}</option>
				{#each FORMATS as format (format)}
					<option value={format}>{format.toUpperCase()}</option>
				{/each}
			</select>
		</label>

		<label>
			{t('toolUi.to')}
			<select bind:value={to}>
				{#each FORMATS as format (format)}
					<option value={format}>{format.toUpperCase()}</option>
				{/each}
			</select>
		</label>

		<button type="button" onclick={swap} disabled={!result.text}>{t('toolUi.swap')}</button>
		<button type="button" onclick={() => (source = '')}>{t('toolUi.clear')}</button>
		<CopyButton {t} value={result.text} />
	</div>

	<div class="panes">
		<TextArea
			label={t('toolUi.input')}
			bind:value={source}
			note={from === 'auto' ? t('toolUi.detected', { format: resolvedFrom.toUpperCase() }) : undefined}
		/>
		<TextArea
			label={t('toolUi.output')}
			value={result.error ? '' : result.text}
			readonly
			note={result.error ?? undefined}
			tone={result.error ? 'error' : 'normal'}
		/>
	</div>
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: calc(var(--unit) * 2);
	}

	label {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	select {
		background: var(--bg);
		color: var(--text);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-size: var(--step-small);
	}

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
</style>
