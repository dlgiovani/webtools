import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile, toBlobURL } from '@ffmpeg/util';

/**
 * Media conversion.
 *
 * Two engines on purpose. Plain image-to-image goes through a canvas, which is
 * instant and needs no download. Audio and video go through ffmpeg.wasm, whose core
 * is ~31MB — far too much to make someone fetch just to turn a PNG into a JPEG.
 * The heavy engine is loaded the first time something actually needs it.
 */

export type MediaKind = 'image' | 'audio' | 'video' | 'unknown';

export interface TargetFormat {
	id: string;
	label: string;
	extension: string;
	mime: string;
	kind: MediaKind;
	/** True when a quality slider applies. */
	lossy: boolean;
	/** Canvas can produce this without ffmpeg. */
	canvasCapable?: boolean;
}

export const FORMATS: TargetFormat[] = [
	{ id: 'jpeg', label: 'JPEG', extension: 'jpg', mime: 'image/jpeg', kind: 'image', lossy: true, canvasCapable: true },
	{ id: 'png', label: 'PNG', extension: 'png', mime: 'image/png', kind: 'image', lossy: false, canvasCapable: true },
	{ id: 'webp', label: 'WebP', extension: 'webp', mime: 'image/webp', kind: 'image', lossy: true, canvasCapable: true },
	{ id: 'avif', label: 'AVIF', extension: 'avif', mime: 'image/avif', kind: 'image', lossy: true },
	{ id: 'gif', label: 'GIF', extension: 'gif', mime: 'image/gif', kind: 'image', lossy: false },

	{ id: 'mp3', label: 'MP3', extension: 'mp3', mime: 'audio/mpeg', kind: 'audio', lossy: true },
	{ id: 'wav', label: 'WAV', extension: 'wav', mime: 'audio/wav', kind: 'audio', lossy: false },
	{ id: 'ogg', label: 'OGG', extension: 'ogg', mime: 'audio/ogg', kind: 'audio', lossy: true },
	{ id: 'm4a', label: 'M4A', extension: 'm4a', mime: 'audio/mp4', kind: 'audio', lossy: true },
	{ id: 'flac', label: 'FLAC', extension: 'flac', mime: 'audio/flac', kind: 'audio', lossy: false },

	{ id: 'mp4', label: 'MP4', extension: 'mp4', mime: 'video/mp4', kind: 'video', lossy: true },
	{ id: 'webm', label: 'WebM', extension: 'webm', mime: 'video/webm', kind: 'video', lossy: true },
	{ id: 'mkv', label: 'MKV', extension: 'mkv', mime: 'video/x-matroska', kind: 'video', lossy: true }
];

export function formatById(id: string): TargetFormat | undefined {
	return FORMATS.find((format) => format.id === id);
}

const IMAGE_EXTENSIONS = new Set([
	'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'avif', 'tif', 'tiff', 'heic', 'heif', 'svg'
]);
const AUDIO_EXTENSIONS = new Set(['mp3', 'wav', 'ogg', 'oga', 'm4a', 'aac', 'flac', 'opus', 'wma']);
const VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mkv', 'mov', 'avi', 'wmv', 'flv', 'm4v', 'mpg', 'mpeg', '3gp']);

export function kindOf(file: File): MediaKind {
	if (file.type.startsWith('image/')) return 'image';
	if (file.type.startsWith('audio/')) return 'audio';
	if (file.type.startsWith('video/')) return 'video';

	const extension = file.name.split('.').pop()?.toLowerCase() ?? '';
	if (IMAGE_EXTENSIONS.has(extension)) return 'image';
	if (AUDIO_EXTENSIONS.has(extension)) return 'audio';
	if (VIDEO_EXTENSIONS.has(extension)) return 'video';

	return 'unknown';
}

/* ---- canvas path -------------------------------------------------------- */

async function convertViaCanvas(
	file: File,
	format: TargetFormat,
	quality: number
): Promise<Blob | null> {
	let bitmap: ImageBitmap;
	try {
		bitmap = await createImageBitmap(file);
	} catch {
		// The browser cannot decode this one — HEIC and most TIFFs land here.
		return null;
	}

	const canvas = document.createElement('canvas');
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;

	const context = canvas.getContext('2d');
	if (!context) {
		bitmap.close();
		return null;
	}

	context.drawImage(bitmap, 0, 0);
	bitmap.close();

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, format.mime, quality)
	);

	// `toBlob` silently falls back to PNG for a type it cannot encode, so check.
	if (!blob || blob.type !== format.mime) return null;
	return blob;
}

/* ---- ffmpeg path -------------------------------------------------------- */

let engine: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

export interface LoadProgress {
	(stage: 'downloading' | 'starting' | 'ready'): void;
}

/**
 * Loads the threaded core from our own origin. Cross-origin isolation must already
 * be in place for this route or `SharedArrayBuffer` will be missing and the threaded
 * core will refuse to start.
 */
export async function loadEngine(onStage?: LoadProgress): Promise<FFmpeg> {
	if (engine) return engine;
	if (loading) return loading;

	loading = (async () => {
		const instance = new FFmpeg();
		const base = '/ffmpeg';

		onStage?.('downloading');

		/*
		 * Everything, the class worker included, is turned into a blob URL first.
		 *
		 * The class worker is pre-bundled into `static/` by scripts/copy-ffmpeg.mjs,
		 * because the library's own copy cannot be used: its path is missing from the
		 * package `exports` map, and letting Vite serve it injects an HMR client that
		 * dies on the absent `document` inside a worker.
		 *
		 * Spawning it straight from its `/ffmpeg/…` URL fails too, with an error event
		 * carrying no message at all — the signature of a policy refusal on a
		 * cross-origin-isolated page. From a blob it starts and answers normally, which
		 * is the same route the core files already take.
		 */
		const [classWorkerURL, coreURL, wasmURL, workerURL] = await Promise.all([
			toBlobURL(`${base}/ffmpeg.worker.js`, 'text/javascript'),
			toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
			toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm'),
			toBlobURL(`${base}/ffmpeg-core.worker.js`, 'text/javascript')
		]);

		onStage?.('starting');
		await instance.load({ classWorkerURL, coreURL, wasmURL, workerURL });

		onStage?.('ready');
		engine = instance;
		return instance;
	})();

	try {
		return await loading;
	} catch (cause) {
		loading = null;
		throw cause;
	}
}

export function engineIsLoaded(): boolean {
	return engine !== null;
}

export function isolationReady(): boolean {
	return typeof window !== 'undefined' && window.crossOriginIsolated === true;
}

export interface ConvertOptions {
	quality: number;
	/** Audio bitrate in kbps, for lossy audio targets. */
	audioBitrate: number;
	/** Longest edge in pixels; 0 leaves the size alone. */
	maxDimension: number;
	/** Drop the video track and keep only audio. */
	audioOnly: boolean;
}

/** Maps our settings onto ffmpeg arguments for one conversion. */
function buildArguments(
	input: string,
	output: string,
	format: TargetFormat,
	options: ConvertOptions
): string[] {
	const args = ['-i', input];

	if (format.kind === 'audio' || options.audioOnly) {
		args.push('-vn');
	}

	if (options.maxDimension > 0 && format.kind !== 'audio' && !options.audioOnly) {
		// Keep the aspect ratio and force even dimensions, which H.264 requires.
		args.push(
			'-vf',
			`scale='if(gt(iw,ih),min(${options.maxDimension},iw),-2)':'if(gt(iw,ih),-2,min(${options.maxDimension},ih))'`
		);
	}

	switch (format.id) {
		case 'mp3':
			args.push('-c:a', 'libmp3lame', '-b:a', `${options.audioBitrate}k`);
			break;
		case 'ogg':
			args.push('-c:a', 'libvorbis', '-b:a', `${options.audioBitrate}k`);
			break;
		case 'm4a':
			args.push('-c:a', 'aac', '-b:a', `${options.audioBitrate}k`);
			break;
		case 'flac':
			args.push('-c:a', 'flac');
			break;
		case 'wav':
			args.push('-c:a', 'pcm_s16le');
			break;
		case 'mp4':
			args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(qualityToCrf(options.quality)), '-c:a', 'aac', '-b:a', `${options.audioBitrate}k`);
			break;
		case 'webm':
			args.push('-c:v', 'libvpx', '-crf', String(qualityToCrf(options.quality)), '-b:v', '0', '-c:a', 'libvorbis');
			break;
		case 'mkv':
			args.push('-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(qualityToCrf(options.quality)), '-c:a', 'aac');
			break;
		case 'jpeg':
			// ffmpeg's JPEG scale runs 2 (best) to 31 (worst).
			args.push('-q:v', String(Math.round(31 - options.quality * 29)));
			break;
		case 'gif':
			args.push('-loop', '0');
			break;
		default:
			break;
	}

	args.push(output);
	return args;
}

/** 0–1 quality onto the x264/VP8 CRF scale, where lower means better. */
function qualityToCrf(quality: number): number {
	return Math.round(51 - quality * 33);
}

export interface ConversionResult {
	blob: Blob;
	engine: 'canvas' | 'ffmpeg';
}

export async function convertFile(
	file: File,
	format: TargetFormat,
	options: ConvertOptions,
	onProgress?: (ratio: number) => void
): Promise<ConversionResult> {
	// Fast path: an image the browser can decode, to a format a canvas can write.
	const sourceKind = kindOf(file);
	const needsResize = options.maxDimension > 0;

	if (sourceKind === 'image' && format.canvasCapable && !needsResize) {
		const blob = await convertViaCanvas(file, format, options.quality);
		if (blob) return { blob, engine: 'canvas' };
	}

	const ffmpeg = await loadEngine();

	const inputName = `in.${file.name.split('.').pop()?.toLowerCase() || 'bin'}`;
	const outputName = `out.${format.extension}`;

	const handler = ({ progress }: { progress: number }) => onProgress?.(progress);
	if (onProgress) ffmpeg.on('progress', handler);

	try {
		await ffmpeg.writeFile(inputName, await fetchFile(file));
		await ffmpeg.exec(buildArguments(inputName, outputName, format, options));

		const data = await ffmpeg.readFile(outputName);
		const bytes = data instanceof Uint8Array ? data : new TextEncoder().encode(String(data));

		// Copied so the blob does not reference ffmpeg's heap, which is reused.
		return { blob: new Blob([new Uint8Array(bytes)], { type: format.mime }), engine: 'ffmpeg' };
	} finally {
		if (onProgress) ffmpeg.off('progress', handler);
		await ffmpeg.deleteFile(inputName).catch(() => {});
		await ffmpeg.deleteFile(outputName).catch(() => {});
	}
}

export function formatsFor(kind: MediaKind): TargetFormat[] {
	if (kind === 'image') return FORMATS.filter((format) => format.kind === 'image');
	if (kind === 'audio') return FORMATS.filter((format) => format.kind === 'audio');
	if (kind === 'video') return FORMATS.filter((format) => format.kind !== 'image');
	return FORMATS;
}
