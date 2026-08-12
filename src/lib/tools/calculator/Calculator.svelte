<script lang="ts">
	import CopyButton from '$lib/components/CopyButton.svelte';
	import NumberField from '$lib/components/NumberField.svelte';
	import type { Translate } from '$lib/i18n';
	import { BCP47, type Locale } from '$lib/i18n/locales';
	import { compile, usesVariable } from './expression';

	interface Props {
		t: Translate;
		locale: Locale;
	}

	let { t, locale }: Props = $props();

	let source = $state('y = sin(x) / x');
	let xMin = $state(-10);
	let xMax = $state(10);
	let canvasEl = $state<HTMLCanvasElement | null>(null);

	const compiled = $derived.by(() => {
		if (source.trim() === '') return { fn: null, error: null as string | null };
		try {
			return { fn: compile(source), error: null };
		} catch (cause) {
			return { fn: null, error: cause instanceof Error ? cause.message : String(cause) };
		}
	});

	const plots = $derived(usesVariable(source));

	/** The scalar answer, for expressions that do not mention `x`. */
	const value = $derived.by(() => {
		if (!compiled.fn || plots) return null;
		try {
			const result = compiled.fn({});
			return Number.isFinite(result)
				? new Intl.NumberFormat(BCP47[locale], { maximumFractionDigits: 10 }).format(result)
				: String(result);
		} catch (cause) {
			return cause instanceof Error ? cause.message : String(cause);
		}
	});

	function sample(fn: (scope: Record<string, number>) => number, width: number) {
		const points: (number | null)[] = [];
		for (let pixel = 0; pixel <= width; pixel += 1) {
			const x = xMin + ((xMax - xMin) * pixel) / width;
			try {
				const y = fn({ x });
				points.push(Number.isFinite(y) ? y : null);
			} catch {
				points.push(null);
			}
		}
		return points;
	}

	/**
	 * Asymptotes would otherwise flatten everything else into a line, so the vertical
	 * range comes from the middle 98% of sampled values rather than the extremes.
	 */
	function verticalRange(points: (number | null)[]) {
		const finite = points.filter((point): point is number => point !== null).sort((a, b) => a - b);
		if (finite.length === 0) return { low: -1, high: 1 };

		const cut = Math.floor(finite.length * 0.01);
		let low = finite[cut];
		let high = finite[finite.length - 1 - cut];

		if (!Number.isFinite(low) || !Number.isFinite(high) || low === high) {
			const centre = Number.isFinite(low) ? low : 0;
			return { low: centre - 1, high: centre + 1 };
		}

		const padding = (high - low) * 0.1;
		return { low: low - padding, high: high + padding };
	}

	function draw() {
		const canvas = canvasEl;
		const fn = compiled.fn;
		if (!canvas || !fn || !plots) return;

		const ratio = window.devicePixelRatio || 1;
		const cssWidth = canvas.clientWidth;
		const cssHeight = 320;
		canvas.width = Math.round(cssWidth * ratio);
		canvas.height = Math.round(cssHeight * ratio);

		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, cssWidth, cssHeight);

		// Colours come from the live theme, so the plot follows light/dark automatically.
		const styles = getComputedStyle(canvas);
		const rule = styles.getPropertyValue('--rule').trim() || '#ccc';
		const muted = styles.getPropertyValue('--text-muted').trim() || '#666';
		const accent = styles.getPropertyValue('--accent-cobalt').trim() || '#1e5fa8';

		const points = sample(fn, Math.round(cssWidth));
		const { low, high } = verticalRange(points);

		const toX = (x: number) => ((x - xMin) / (xMax - xMin)) * cssWidth;
		const toY = (y: number) => cssHeight - ((y - low) / (high - low)) * cssHeight;

		// Grid
		ctx.strokeStyle = rule;
		ctx.lineWidth = 1;
		ctx.beginPath();
		for (let step = 0; step <= 10; step += 1) {
			const x = Math.round((cssWidth * step) / 10) + 0.5;
			const y = Math.round((cssHeight * step) / 10) + 0.5;
			ctx.moveTo(x, 0);
			ctx.lineTo(x, cssHeight);
			ctx.moveTo(0, y);
			ctx.lineTo(cssWidth, y);
		}
		ctx.stroke();

		// Axes, drawn only where zero is actually in view
		ctx.strokeStyle = muted;
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		if (low <= 0 && high >= 0) {
			const zero = Math.round(toY(0)) + 0.5;
			ctx.moveTo(0, zero);
			ctx.lineTo(cssWidth, zero);
		}
		if (xMin <= 0 && xMax >= 0) {
			const zero = Math.round(toX(0)) + 0.5;
			ctx.moveTo(zero, 0);
			ctx.lineTo(zero, cssHeight);
		}
		ctx.stroke();

		// The curve. A break in the path marks a gap or a jump across an asymptote.
		ctx.strokeStyle = accent;
		ctx.lineWidth = 2;
		ctx.lineJoin = 'round';
		ctx.beginPath();

		const span = high - low;
		let drawing = false;
		let previous: number | null = null;

		points.forEach((y, pixel) => {
			if (y === null) {
				drawing = false;
				previous = null;
				return;
			}

			const jumped = previous !== null && Math.abs(y - previous) > span * 0.5;
			const px = (pixel / points.length) * cssWidth;
			const py = toY(y);

			if (!drawing || jumped) {
				ctx.moveTo(px, py);
				drawing = true;
			} else {
				ctx.lineTo(px, py);
			}
			previous = y;
		});

		ctx.stroke();

		bounds = { low, high };
	}

	let bounds = $state({ low: -1, high: 1 });

	$effect(() => {
		// Touch the reactive inputs so the plot redraws when any of them change.
		void [source, xMin, xMax, compiled, plots, canvasEl];
		draw();
	});

	$effect(() => {
		if (!canvasEl) return;
		const observer = new ResizeObserver(() => draw());
		observer.observe(canvasEl);
		return () => observer.disconnect();
	});

	const format = (value: number) =>
		new Intl.NumberFormat(BCP47[locale], { maximumFractionDigits: 3 }).format(value);
</script>

<div class="tool">
	<div class="entry">
		<label for="expression">{t('toolUi.expression')}</label>
		<input id="expression" type="text" bind:value={source} spellcheck="false" autocomplete="off" />
	</div>

	{#if compiled.error}
		<p class="problem" role="alert">{compiled.error}</p>
	{:else if plots}
		<div class="range">
			<NumberField label="x min" value={xMin} min={-1e6} max={1e6} oninput={(v) => (xMin = v < xMax ? v : xMax - 1)} />
			<NumberField label="x max" value={xMax} min={-1e6} max={1e6} oninput={(v) => (xMax = v > xMin ? v : xMin + 1)} />
		</div>

		<figure>
			<!-- Content inside a canvas is its accessible fallback; no explicit role needed. -->
			<canvas bind:this={canvasEl} aria-label={t('toolUi.plotAlt', { expression: source })}>
				{t('toolUi.plotAlt', { expression: source })}
			</canvas>
			<figcaption>
				x: {format(xMin)} … {format(xMax)} · y: {format(bounds.low)} … {format(bounds.high)}
			</figcaption>
		</figure>
	{:else if value !== null}
		<div class="result">
			<output aria-live="polite">{value}</output>
			<CopyButton {t} value={String(value)} />
		</div>
	{/if}

	<details>
		<summary>{t('toolUi.whatYouCanType')}</summary>
		<p class="hint">{t('toolUi.calculatorHelp')}</p>
	</details>
</div>

<style>
	.tool {
		display: flex;
		flex-direction: column;
		gap: var(--gutter);
	}

	.entry {
		display: flex;
		flex-direction: column;
		gap: calc(var(--unit));
	}

	label {
		font-size: 0.6875rem;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
	}

	input[type='text'] {
		background: var(--bg);
		border: 1px solid var(--rule);
		border-radius: 0;
		padding: calc(var(--unit) * 3);
		font-family: var(--font-mono);
		font-size: var(--step-head);
		color: var(--text);
	}

	input[type='text']:hover {
		border-color: var(--text);
	}

	.range {
		display: flex;
		gap: calc(var(--unit) * 3);
	}

	.range :global(.field) {
		max-width: 10rem;
	}

	figure {
		margin: 0;
		background: var(--surface);
		padding: var(--gutter);
	}

	canvas {
		display: block;
		width: 100%;
		height: 320px;
	}

	figcaption {
		margin-top: calc(var(--unit) * 2);
		font-family: var(--font-mono);
		font-size: var(--step-small);
		color: var(--text-muted);
	}

	.result {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--unit) * 4);
		background: var(--surface);
		padding: calc(var(--unit) * 6);
	}

	output {
		font-family: var(--font-mono);
		font-size: var(--step-title);
		word-break: break-all;
	}

	.problem {
		background: var(--accent-crimson);
		color: var(--on-accent);
		padding: calc(var(--unit) * 3);
		margin: 0;
	}

	details {
		font-size: var(--step-small);
	}

	summary {
		cursor: pointer;
		color: var(--text-muted);
	}

	.hint {
		margin: calc(var(--unit) * 2) 0 0;
		color: var(--text-muted);
		max-width: 46rem;
	}
</style>
