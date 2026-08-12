export interface Rgb {
	r: number;
	g: number;
	b: number;
}

export interface Hsl {
	h: number;
	s: number;
	l: number;
}

export interface Oklch {
	l: number;
	c: number;
	h: number;
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const round = (value: number, places = 0) => {
	const factor = 10 ** places;
	return Math.round(value * factor) / factor;
};

/* ---- parsing ------------------------------------------------------------ */

function parseHex(input: string): Rgb | null {
	const match = /^#?([0-9a-f]{3,8})$/i.exec(input.trim());
	if (!match) return null;

	let hex = match[1];
	if (hex.length === 3 || hex.length === 4) {
		hex = hex
			.slice(0, 3)
			.split('')
			.map((char) => char + char)
			.join('');
	}
	if (hex.length === 8) hex = hex.slice(0, 6);
	if (hex.length !== 6) return null;

	const value = Number.parseInt(hex, 16);
	return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

/** Accepts both the legacy comma syntax and the modern space-separated one. */
function numbersIn(input: string): number[] {
	return (input.match(/-?\d*\.?\d+/g) ?? []).map(Number);
}

export function parseColour(input: string): Rgb | null {
	const text = input.trim().toLowerCase();
	if (!text) return null;

	if (text.startsWith('rgb')) {
		const [r, g, b] = numbersIn(text);
		if ([r, g, b].some((value) => value === undefined || Number.isNaN(value))) return null;
		return { r: clamp(r, 0, 255), g: clamp(g, 0, 255), b: clamp(b, 0, 255) };
	}

	if (text.startsWith('hsl')) {
		const [h, s, l] = numbersIn(text);
		if ([h, s, l].some((value) => value === undefined || Number.isNaN(value))) return null;
		return hslToRgb({ h, s, l });
	}

	if (text.startsWith('oklch')) {
		const [l, c, h] = numbersIn(text);
		if ([l, c, h].some((value) => value === undefined || Number.isNaN(value))) return null;
		// A lightness written as `62.8%` arrives as 62.8 and has to come back to 0–1.
		return oklchToRgb({ l: l > 1.5 ? l / 100 : l, c, h });
	}

	return parseHex(text);
}

/* ---- sRGB <-> HSL ------------------------------------------------------- */

export function rgbToHsl({ r, g, b }: Rgb): Hsl {
	const rn = r / 255;
	const gn = g / 255;
	const bn = b / 255;

	const max = Math.max(rn, gn, bn);
	const min = Math.min(rn, gn, bn);
	const delta = max - min;
	const l = (max + min) / 2;

	if (delta === 0) return { h: 0, s: 0, l: l * 100 };

	const s = delta / (1 - Math.abs(2 * l - 1));
	let h: number;

	if (max === rn) h = ((gn - bn) / delta) % 6;
	else if (max === gn) h = (bn - rn) / delta + 2;
	else h = (rn - gn) / delta + 4;

	h *= 60;
	if (h < 0) h += 360;

	return { h, s: s * 100, l: l * 100 };
}

export function hslToRgb({ h, s, l }: Hsl): Rgb {
	const hn = ((h % 360) + 360) % 360;
	const sn = clamp(s / 100);
	const ln = clamp(l / 100);

	const c = (1 - Math.abs(2 * ln - 1)) * sn;
	const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
	const m = ln - c / 2;

	const [r, g, b] =
		hn < 60
			? [c, x, 0]
			: hn < 120
				? [x, c, 0]
				: hn < 180
					? [0, c, x]
					: hn < 240
						? [0, x, c]
						: hn < 300
							? [x, 0, c]
							: [c, 0, x];

	return {
		r: Math.round((r + m) * 255),
		g: Math.round((g + m) * 255),
		b: Math.round((b + m) * 255)
	};
}

/* ---- sRGB <-> OKLCH ----------------------------------------------------- */

const toLinear = (channel: number) =>
	channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const fromLinear = (channel: number) =>
	channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;

/** Björn Ottosson's Oklab. Perceptually uniform, so interpolation behaves. */
export function rgbToOklch({ r, g, b }: Rgb): Oklch {
	const lr = toLinear(r / 255);
	const lg = toLinear(g / 255);
	const lb = toLinear(b / 255);

	const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
	const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
	const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

	const okL = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
	const okA = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
	const okB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

	const c = Math.hypot(okA, okB);
	let h = (Math.atan2(okB, okA) * 180) / Math.PI;
	if (h < 0) h += 360;

	return { l: okL, c, h: c < 1e-6 ? 0 : h };
}

export function oklchToRgb({ l, c, h }: Oklch): Rgb {
	const hRad = (h * Math.PI) / 180;
	const okA = c * Math.cos(hRad);
	const okB = c * Math.sin(hRad);

	const lCube = (l + 0.3963377774 * okA + 0.2158037573 * okB) ** 3;
	const mCube = (l - 0.1055613458 * okA - 0.0638541728 * okB) ** 3;
	const sCube = (l - 0.0894841775 * okA - 1.291485548 * okB) ** 3;

	const lr = 4.0767416621 * lCube - 3.3077115913 * mCube + 0.2309699292 * sCube;
	const lg = -1.2684380046 * lCube + 2.6097574011 * mCube - 0.3413193965 * sCube;
	const lb = -0.0041960863 * lCube - 0.7034186147 * mCube + 1.707614701 * sCube;

	return {
		r: Math.round(clamp(fromLinear(lr)) * 255),
		g: Math.round(clamp(fromLinear(lg)) * 255),
		b: Math.round(clamp(fromLinear(lb)) * 255)
	};
}

/* ---- contrast ----------------------------------------------------------- */

export function relativeLuminance({ r, g, b }: Rgb): number {
	const [lr, lg, lb] = [r, g, b].map((channel) => toLinear(channel / 255));
	return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function contrastRatio(a: Rgb, b: Rgb): number {
	const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
	return (lighter + 0.05) / (darker + 0.05);
}

export type WcagLevel = 'AAA' | 'AA' | 'AA Large' | 'Fail';

/** WCAG 1.4.3/1.4.6 thresholds. "Large" means 18.66px bold or 24px regular and up. */
export function wcagLevel(ratio: number): WcagLevel {
	if (ratio >= 7) return 'AAA';
	if (ratio >= 4.5) return 'AA';
	if (ratio >= 3) return 'AA Large';
	return 'Fail';
}

/* ---- formatting --------------------------------------------------------- */

export function toHex({ r, g, b }: Rgb): string {
	return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
}

export function formatRgb(rgb: Rgb): string {
	return `rgb(${Math.round(rgb.r)} ${Math.round(rgb.g)} ${Math.round(rgb.b)})`;
}

export function formatHsl(hsl: Hsl): string {
	return `hsl(${round(hsl.h, 1)} ${round(hsl.s, 1)}% ${round(hsl.l, 1)}%)`;
}

export function formatOklch(oklch: Oklch): string {
	return `oklch(${round(oklch.l * 100, 2)}% ${round(oklch.c, 4)} ${round(oklch.h, 2)})`;
}
