export type Rotation = 0 | 90 | 180 | 270;

export interface Rect {
	x: number;
	y: number;
	width: number;
	height: number;
}

/** Percentages are CSS-filter percentages: 100 is neutral for the first three. */
export interface Adjustments {
	brightness: number;
	contrast: number;
	saturation: number;
	hueRotate: number;
	grayscale: number;
	sepia: number;
	invert: number;
	blur: number;
}

export type RegionShape = 'rect' | 'ellipse';
export type RegionEffect = 'blur' | 'pixelate';

/**
 * An effect confined to one area. Coordinates are source-image pixels, matching
 * `crop`, so a region survives rotation and resizing without being re-anchored.
 */
export interface Region extends Rect {
	id: string;
	shape: RegionShape;
	effect: RegionEffect;
	/** Blur radius in pixels, or pixelate block size — whichever `effect` names. */
	strength: number;
}

export interface EditState {
	/** In source-image pixels. `null` means the whole image. */
	crop: Rect | null;
	rotation: Rotation;
	flipH: boolean;
	flipV: boolean;
	skewX: number;
	skewY: number;
	/** Output size in pixels, before the preview downscale. */
	width: number;
	height: number;
	/** Block size in pixels; 1 or less disables it. */
	pixelate: number;
	adjustments: Adjustments;
	regions: Region[];
}

export const NEUTRAL_ADJUSTMENTS: Adjustments = {
	brightness: 100,
	contrast: 100,
	saturation: 100,
	hueRotate: 0,
	grayscale: 0,
	sepia: 0,
	invert: 0,
	blur: 0
};

export function initialState(width: number, height: number): EditState {
	return {
		crop: null,
		rotation: 0,
		flipH: false,
		flipV: false,
		skewX: 0,
		skewY: 0,
		width,
		height,
		pixelate: 1,
		adjustments: { ...NEUTRAL_ADJUSTMENTS },
		regions: []
	};
}

export const DEFAULT_STRENGTH: Record<RegionEffect, number> = {
	blur: 12,
	pixelate: 16
};

export function createRegion(effect: RegionEffect, area: Rect): Region {
	return {
		id: crypto.randomUUID(),
		shape: 'rect',
		effect,
		strength: DEFAULT_STRENGTH[effect],
		...area
	};
}
