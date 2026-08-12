import type { Adjustments, EditState, Rect, Region } from './types';

export type ImageSource = HTMLImageElement | ImageBitmap;

export interface Size {
	width: number;
	height: number;
}

export function sourceSize(source: ImageSource): Size {
	return source instanceof HTMLImageElement
		? { width: source.naturalWidth, height: source.naturalHeight }
		: { width: source.width, height: source.height };
}

export function cropRectFor(size: Size, state: EditState): Rect {
	return state.crop ?? { x: 0, y: 0, width: size.width, height: size.height };
}

export function cropRect(source: ImageSource, state: EditState): Rect {
	return cropRectFor(sourceSize(source), state);
}

/**
 * Rotation, flip and skew as a single matrix. Order matters: rotate first so the
 * skew axes stay aligned with what the user sees on screen.
 */
export function transformMatrix(state: EditState): DOMMatrix {
	const matrix = new DOMMatrix();
	matrix.rotateSelf(state.rotation);
	matrix.scaleSelf(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
	matrix.skewXSelf(state.skewX);
	matrix.skewYSelf(state.skewY);
	return matrix;
}

function boundingBox(width: number, height: number, matrix: DOMMatrix) {
	const corners = [
		[0, 0],
		[width, 0],
		[width, height],
		[0, height]
	].map(([x, y]) => matrix.transformPoint(new DOMPoint(x, y)));

	const xs = corners.map((point) => point.x);
	const ys = corners.map((point) => point.y);

	const minX = Math.min(...xs);
	const minY = Math.min(...ys);

	return { minX, minY, width: Math.max(...xs) - minX, height: Math.max(...ys) - minY };
}

/**
 * The size the image takes after cropping, rotating and skewing but before resizing.
 * This is the baseline the width/height fields and the scale slider work against.
 */
export function naturalSizeFor(size: Size, state: EditState): Size {
	const crop = cropRectFor(size, state);
	const box = boundingBox(crop.width, crop.height, transformMatrix(state));

	return {
		width: Math.max(1, Math.round(box.width)),
		height: Math.max(1, Math.round(box.height))
	};
}

export function naturalSize(source: ImageSource, state: EditState): Size {
	return naturalSizeFor(sourceSize(source), state);
}

function filterString(adjustments: Adjustments, scale: number): string {
	const { brightness, contrast, saturation, hueRotate, grayscale, sepia, invert, blur } =
		adjustments;

	return [
		`brightness(${brightness}%)`,
		`contrast(${contrast}%)`,
		`saturate(${saturation}%)`,
		`hue-rotate(${hueRotate}deg)`,
		`grayscale(${grayscale}%)`,
		`sepia(${sepia}%)`,
		`invert(${invert}%)`,
		// Blur is a distance, so it has to shrink with the preview or the preview lies.
		`blur(${(blur * scale).toFixed(2)}px)`
	].join(' ');
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	return canvas;
}

/** Downscale-then-upscale with smoothing off — the cheapest honest mosaic. */
function applyPixelate(canvas: HTMLCanvasElement, block: number) {
	if (block <= 1) return;

	const { width, height } = canvas;
	const smallWidth = Math.max(1, Math.round(width / block));
	const smallHeight = Math.max(1, Math.round(height / block));

	const small = makeCanvas(smallWidth, smallHeight);
	const smallCtx = small.getContext('2d');
	if (!smallCtx) return;
	smallCtx.drawImage(canvas, 0, 0, smallWidth, smallHeight);

	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.filter = 'none';
	ctx.clearRect(0, 0, width, height);
	ctx.imageSmoothingEnabled = false;
	ctx.drawImage(small, 0, 0, width, height);
	ctx.imageSmoothingEnabled = true;
}

/** A whole-canvas copy carrying one region's effect, ready to be clipped back in. */
function effectedCopy(
	base: HTMLCanvasElement,
	region: Region,
	scale: number
): HTMLCanvasElement | null {
	const copy = makeCanvas(base.width, base.height);
	const ctx = copy.getContext('2d');
	if (!ctx) return null;

	if (region.effect === 'blur') {
		ctx.filter = `blur(${(region.strength * scale).toFixed(2)}px)`;
		ctx.drawImage(base, 0, 0);
	} else {
		ctx.drawImage(base, 0, 0);
		applyPixelate(copy, Math.max(2, region.strength * scale));
	}

	return copy;
}

/**
 * Draws each region's effect back over the base, clipped to its shape.
 * The clip path is laid out in crop-local coordinates under the same matrix the
 * image was drawn with, so a region stays put through rotation, flip and skew.
 */
function compositeRegions(
	canvas: HTMLCanvasElement,
	regions: readonly Region[],
	crop: Rect,
	full: DOMMatrix,
	scale: number
) {
	if (regions.length === 0) return;

	const ctx = canvas.getContext('2d');
	if (!ctx) return;

	for (const region of regions) {
		if (region.width < 1 || region.height < 1) continue;

		// Built from the running canvas, so stacked regions compound as you would expect.
		const effected = effectedCopy(canvas, region, scale);
		if (!effected) continue;

		const x = region.x - crop.x;
		const y = region.y - crop.y;

		ctx.save();
		ctx.setTransform(full.a, full.b, full.c, full.d, full.e, full.f);
		ctx.beginPath();

		if (region.shape === 'ellipse') {
			ctx.ellipse(
				x + region.width / 2,
				y + region.height / 2,
				region.width / 2,
				region.height / 2,
				0,
				0,
				Math.PI * 2
			);
		} else {
			ctx.rect(x, y, region.width, region.height);
		}

		ctx.clip();
		// The clip is fixed in device space once set, so the transform can go back to
		// identity to blit the effected copy pixel-for-pixel.
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.filter = 'none';
		ctx.drawImage(effected, 0, 0);
		ctx.restore();
	}
}

export interface RenderResult {
	canvas: HTMLCanvasElement;
	/** Maps output pixels back to source pixels — the crop overlay needs this. */
	matrix: DOMMatrix;
}

/**
 * Renders the full pipeline in one pass:
 * crop → transform → resize → filter → pixelate → regional effects.
 * `scale` below 1 produces a cheap preview; export calls it at 1.
 */
export function render(source: ImageSource, state: EditState, scale = 1): RenderResult {
	const crop = cropRect(source, state);
	const matrix = transformMatrix(state);
	const box = boundingBox(crop.width, crop.height, matrix);

	const naturalWidth = Math.max(1, box.width);
	const naturalHeight = Math.max(1, box.height);

	const outWidth = Math.max(1, Math.round(state.width * scale));
	const outHeight = Math.max(1, Math.round(state.height * scale));

	const canvas = makeCanvas(outWidth, outHeight);
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('2D canvas context unavailable');

	// Compose: shift the transformed image to the origin, then fit it to the output size.
	const full = new DOMMatrix()
		.scaleSelf(outWidth / naturalWidth, outHeight / naturalHeight)
		.translateSelf(-box.minX, -box.minY)
		.multiplySelf(matrix);

	ctx.filter = filterString(state.adjustments, scale);
	ctx.imageSmoothingQuality = 'high';
	ctx.setTransform(full.a, full.b, full.c, full.d, full.e, full.f);
	ctx.drawImage(
		source,
		crop.x,
		crop.y,
		crop.width,
		crop.height,
		0,
		0,
		crop.width,
		crop.height
	);

	applyPixelate(canvas, state.pixelate);
	compositeRegions(canvas, state.regions, crop, full, scale);

	return { canvas, matrix: full };
}

function scaleRect(rect: Rect, ratioX: number, ratioY: number): Rect {
	return {
		x: Math.round(rect.x * ratioX),
		y: Math.round(rect.y * ratioY),
		width: Math.max(1, Math.round(rect.width * ratioX)),
		height: Math.max(1, Math.round(rect.height * ratioY))
	};
}

function clampRect(rect: Rect, bounds: Size): Rect | null {
	const x = Math.min(Math.max(0, rect.x), Math.max(0, bounds.width - 1));
	const y = Math.min(Math.max(0, rect.y), Math.max(0, bounds.height - 1));
	const width = Math.min(rect.width, bounds.width - x);
	const height = Math.min(rect.height, bounds.height - y);

	return width < 1 || height < 1 ? null : { x, y, width, height };
}

/**
 * Re-anchors an edit onto a different image, which is what lets the settings survive
 * swapping the picture and lets one set of settings drive a whole batch.
 *
 * Geometry (crop, regions) is in source pixels, so it is rescaled proportionally when
 * the new image is a different size. Effect strengths are output-space quantities the
 * user tuned by eye, so they are carried across untouched.
 */
export function carryOver(previous: EditState, from: Size, to: Size): EditState {
	const sameSize = from.width === to.width && from.height === to.height;
	const ratioX = from.width ? to.width / from.width : 1;
	const ratioY = from.height ? to.height / from.height : 1;

	const previousNatural = naturalSizeFor(from, previous);
	const percent = previousNatural.width ? previous.width / previousNatural.width : 1;

	const crop = previous.crop
		? clampRect(sameSize ? previous.crop : scaleRect(previous.crop, ratioX, ratioY), to)
		: null;

	const regions = previous.regions
		.map((region) => {
			const area = sameSize ? region : { ...region, ...scaleRect(region, ratioX, ratioY) };
			const clamped = clampRect(area, to);
			return clamped ? { ...region, ...clamped } : null;
		})
		.filter((region): region is Region => region !== null);

	const next: EditState = {
		...previous,
		adjustments: { ...previous.adjustments },
		crop,
		regions
	};

	const natural = naturalSizeFor(to, next);
	next.width = Math.max(1, Math.round(natural.width * percent));
	next.height = Math.max(1, Math.round(natural.height * percent));

	return next;
}

export function canvasToBlob(
	canvas: HTMLCanvasElement,
	type: string,
	quality: number
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))),
			type,
			quality
		);
	});
}

export function formatBytes(bytes: number, locale: string): string {
	const units = ['B', 'kB', 'MB', 'GB'];
	let value = bytes;
	let unit = 0;

	while (value >= 1024 && unit < units.length - 1) {
		value /= 1024;
		unit += 1;
	}

	const formatted = new Intl.NumberFormat(locale, {
		maximumFractionDigits: value < 10 && unit > 0 ? 1 : 0
	}).format(value);

	return `${formatted} ${units[unit]}`;
}
