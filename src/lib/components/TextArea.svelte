<script lang="ts">
	interface Props {
		label: string;
		value: string;
		readonly?: boolean;
		rows?: number;
		placeholder?: string;
		/** Shown beneath the label — a detected format, a byte count, an error. */
		note?: string;
		tone?: 'normal' | 'error';
	}

	let {
		label,
		value = $bindable(),
		readonly = false,
		rows = 12,
		placeholder,
		note,
		tone = 'normal'
	}: Props = $props();

	const id = $props.id();
</script>

<div class="area">
	<div class="head">
		<label for={id}>{label}</label>
		{#if note}
			<span class="note" class:error={tone === 'error'}>{note}</span>
		{/if}
	</div>
	<textarea {id} {rows} {readonly} {placeholder} bind:value spellcheck="false"></textarea>
</div>

<style>
	.area {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		min-width: 0;
	}

	.head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: calc(var(--unit) * 2);
	}

	label {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	.note {
		font-size: var(--step-small);
		color: var(--text-muted);
		font-family: var(--font-mono);
	}

	.note.error {
		color: var(--accent-crimson);
	}

	textarea {
		width: 100%;
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 3);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		line-height: 1.6;
		resize: vertical;
	}

	textarea:hover {
		border-color: var(--text);
	}

	textarea[readonly] {
		background: var(--surface-2);
	}
</style>
