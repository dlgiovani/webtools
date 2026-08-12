<script lang="ts">
	interface Props {
		label: string;
		value: number;
		min: number;
		max: number;
		step?: number;
		/** Rendered next to the label, e.g. `120%` or `4 px`. */
		display?: string;
		/**
		 * Supplied when the value is derived rather than owned — the scale and skew
		 * sliders both have to recompute other fields, so the parent handles the update.
		 */
		oninput?: (value: number) => void;
	}

	let {
		label,
		value = $bindable(),
		min,
		max,
		step = 1,
		display,
		oninput
	}: Props = $props();

	const id = $props.id();

	function handle(event: Event) {
		const next = Number((event.currentTarget as HTMLInputElement).value);
		if (!Number.isFinite(next)) return;
		value = next;
		oninput?.(next);
	}
</script>

<div class="slider">
	<div class="row">
		<label for={id}>{label}</label>
		<output for={id}>{display ?? value}</output>
	</div>
	<input {id} type="range" {min} {max} {step} {value} oninput={handle} />
</div>

<style>
	.slider {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
	}

	.row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: calc(var(--unit) * 2);
		font-size: var(--step-small);
	}

	output {
		color: var(--text-muted);
		font-family: var(--font-mono);
	}

	/* Metro sliders: a thin rail with a square grip. */
	input[type='range'] {
		-webkit-appearance: none;
		appearance: none;
		width: 100%;
		height: 20px;
		background: transparent;
		cursor: pointer;
	}

	input[type='range']::-webkit-slider-runnable-track {
		height: 2px;
		background: var(--rule);
	}

	input[type='range']::-moz-range-track {
		height: 2px;
		background: var(--rule);
	}

	input[type='range']::-webkit-slider-thumb {
		-webkit-appearance: none;
		appearance: none;
		width: 10px;
		height: 20px;
		margin-top: -9px;
		background: var(--text);
		border: 0;
		border-radius: 0;
	}

	input[type='range']::-moz-range-thumb {
		width: 10px;
		height: 20px;
		background: var(--text);
		border: 0;
		border-radius: 0;
	}
</style>
