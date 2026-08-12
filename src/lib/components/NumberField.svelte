<script lang="ts">
	interface Props {
		label: string;
		value: number;
		min?: number;
		max?: number;
		step?: number;
		/**
		 * Callback rather than `bind:value`: several fields here are interdependent
		 * (locked aspect ratio, clamped crop), so the parent has to own the update.
		 */
		oninput: (value: number) => void;
	}

	let { label, value, min = 1, max, step = 1, oninput }: Props = $props();

	const id = $props.id();

	function handle(event: Event) {
		const next = Number((event.currentTarget as HTMLInputElement).value);
		if (Number.isFinite(next)) oninput(next);
	}
</script>

<div class="field">
	<label for={id}>{label}</label>
	<input {id} type="number" {min} {max} {step} {value} oninput={handle} />
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
		min-width: 0;
	}

	label {
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	input {
		width: 100%;
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 1.5) calc(var(--unit) * 2);
		font-family: var(--font-mono);
	}

	input:hover {
		border-color: var(--text);
	}
</style>
