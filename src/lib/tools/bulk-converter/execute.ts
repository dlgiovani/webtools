import { PDFDocument } from 'pdf-lib';
import { createZip, type ZipEntry } from '$lib/files/zip';
import type { Plan, PlannedOutput, SourceFile } from './engine';

/**
 * The executing half of the bulk converter. `engine.ts` decides what to produce;
 * this produces it and puts it somewhere.
 *
 * Two sinks, because writing back into the user's own folders needs the File System
 * Access API, which only Chromium has. Everywhere else the same plan is delivered as
 * a ZIP with the folder structure intact — same result, one extra step.
 */

/* ---- reading the tree --------------------------------------------------- */

export interface LoadedTree {
	files: SourceFile[];
	blobs: Map<string, File>;
	rootName: string;
}

function describe(path: string, file: File): SourceFile {
	const at = path.lastIndexOf('/');
	const dir = at === -1 ? '' : path.slice(0, at);
	const name = at === -1 ? path : path.slice(at + 1);
	const dot = name.lastIndexOf('.');

	return {
		path,
		name,
		dir,
		stem: dot === -1 ? name : name.slice(0, dot),
		ext: dot === -1 ? '' : name.slice(dot + 1).toLowerCase(),
		size: file.size,
		lastModified: file.lastModified
	};
}

/** Depth guard: a symlink loop or a pathological tree should not hang the tab. */
const MAX_DEPTH = 12;

export async function readDirectoryHandle(
	root: FileSystemDirectoryHandle
): Promise<LoadedTree> {
	const files: SourceFile[] = [];
	const blobs = new Map<string, File>();

	async function walk(handle: FileSystemDirectoryHandle, prefix: string, depth: number) {
		if (depth > MAX_DEPTH) return;

		for await (const [name, child] of handle.entries()) {
			// Skip the dot-directories no one means to convert.
			if (name.startsWith('.')) continue;

			const path = prefix === '' ? name : `${prefix}/${name}`;

			if (child.kind === 'directory') {
				await walk(child as FileSystemDirectoryHandle, path, depth + 1);
			} else {
				const file = await (child as FileSystemFileHandle).getFile();
				files.push(describe(path, file));
				blobs.set(path, file);
			}
		}
	}

	await walk(root, '', 0);
	return { files, blobs, rootName: root.name };
}

/** Fallback path: `<input webkitdirectory>` gives paths in `webkitRelativePath`. */
export function readFileList(list: FileList): LoadedTree {
	const files: SourceFile[] = [];
	const blobs = new Map<string, File>();
	let rootName = '';

	for (const file of Array.from(list)) {
		const relative = file.webkitRelativePath || file.name;
		const segments = relative.split('/');

		// The picker includes the chosen folder itself as the first segment; drop it
		// so paths match what the directory-handle reader produces.
		if (segments.length > 1) {
			rootName ||= segments[0];
			segments.shift();
		}

		const path = segments.join('/');
		if (segments.some((segment) => segment.startsWith('.'))) continue;

		files.push(describe(path, file));
		blobs.set(path, file);
	}

	return { files, blobs, rootName: rootName || 'files' };
}

/* ---- sinks -------------------------------------------------------------- */

export interface Sink {
	write(path: string, data: Uint8Array<ArrayBuffer>, mime: string): Promise<void>;
	finish(): Promise<void>;
	readonly label: 'folder' | 'zip';
}

export function createDirectorySink(root: FileSystemDirectoryHandle): Sink {
	return {
		label: 'folder',
		async write(path, data) {
			const segments = path.split('/');
			const name = segments.pop()!;

			let directory = root;
			for (const segment of segments) {
				directory = await directory.getDirectoryHandle(segment, { create: true });
			}

			const handle = await directory.getFileHandle(name, { create: true });
			const writable = await handle.createWritable();
			await writable.write(data);
			await writable.close();
		},
		async finish() {
			// Nothing to flush: each file is closed as it is written.
		}
	};
}

export function createZipSink(filename: string, save: (blob: Blob, name: string) => void): Sink {
	const entries: ZipEntry[] = [];

	return {
		label: 'zip',
		async write(path, data) {
			entries.push({ name: path, data });
		},
		async finish() {
			save(createZip(entries), filename);
		}
	};
}

/* ---- conversions -------------------------------------------------------- */

async function bytesOf(file: File): Promise<Uint8Array<ArrayBuffer>> {
	return new Uint8Array(await file.arrayBuffer());
}

/** Re-encodes through a canvas. Used for formats pdf-lib cannot embed directly. */
async function reencode(file: File, mime: string, quality: number): Promise<Uint8Array<ArrayBuffer>> {
	const bitmap = await createImageBitmap(file);
	const canvas = document.createElement('canvas');
	canvas.width = bitmap.width;
	canvas.height = bitmap.height;

	const context = canvas.getContext('2d');
	if (!context) throw new Error('2D canvas context unavailable');
	context.drawImage(bitmap, 0, 0);
	bitmap.close();

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, mime, quality)
	);
	if (!blob) throw new Error('Canvas export failed');

	return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Builds one PDF from a folder's files, in the order the plan fixed.
 *
 * JPEG and PNG embed directly, keeping their original compression. Other images are
 * re-encoded to PNG first. A PDF among the inputs has its pages copied in, which
 * makes "merge everything in this folder" work even when it is already mixed.
 */
async function buildPdf(inputs: File[], quality: number): Promise<Uint8Array<ArrayBuffer>> {
	const pdf = await PDFDocument.create();

	for (const file of inputs) {
		const lower = file.name.toLowerCase();

		if (lower.endsWith('.pdf')) {
			const source = await PDFDocument.load(await file.arrayBuffer(), {
				ignoreEncryption: true
			});
			const pages = await pdf.copyPages(source, source.getPageIndices());
			for (const page of pages) pdf.addPage(page);
			continue;
		}

		let image;
		if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) {
			image = await pdf.embedJpg(await bytesOf(file));
		} else if (lower.endsWith('.png')) {
			image = await pdf.embedPng(await bytesOf(file));
		} else {
			image = await pdf.embedPng(await reencode(file, 'image/png', quality));
		}

		// One page per image, sized to the image, so nothing is cropped or letterboxed.
		const page = pdf.addPage([image.width, image.height]);
		page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
	}

	// Copied into a fresh buffer: pdf-lib returns a view over an `ArrayBufferLike`,
	// which does not satisfy `BlobPart`.
	return new Uint8Array(await pdf.save());
}

const MIME_FOR: Record<string, string> = {
	jpeg: 'image/jpeg',
	png: 'image/png',
	webp: 'image/webp',
	pdf: 'application/pdf'
};

async function produce(
	output: PlannedOutput,
	blobs: Map<string, File>,
	quality: number
): Promise<{ data: Uint8Array<ArrayBuffer>; mime: string }> {
	const inputs = output.inputs
		.map((source) => blobs.get(source.path))
		.filter((file): file is File => file !== undefined);

	if (inputs.length === 0) throw new Error('Inputs missing');

	switch (output.action) {
		case 'pdf':
			return { data: await buildPdf(inputs, quality), mime: 'application/pdf' };
		case 'copy':
			return { data: await bytesOf(inputs[0]), mime: inputs[0].type || 'application/octet-stream' };
		case 'jpeg':
		case 'png':
		case 'webp': {
			const mime = MIME_FOR[output.action];
			return { data: await reencode(inputs[0], mime, quality), mime };
		}
	}
}

/* ---- running ------------------------------------------------------------ */

export interface RunReport {
	written: number;
	failures: { path: string; reason: string }[];
	cancelled: boolean;
}

export interface RunOptions {
	quality?: number;
	onProgress?: (done: number, total: number, path: string) => void;
	signal?: AbortSignal;
}

export async function runPlan(
	plan: Plan,
	blobs: Map<string, File>,
	sink: Sink,
	options: RunOptions = {}
): Promise<RunReport> {
	const { quality = 0.92, onProgress, signal } = options;
	const failures: RunReport['failures'] = [];
	let written = 0;

	for (const [index, output] of plan.outputs.entries()) {
		if (signal?.aborted) {
			return { written, failures, cancelled: true };
		}

		onProgress?.(index, plan.outputs.length, output.path);

		try {
			const { data, mime } = await produce(output, blobs, quality);
			await sink.write(output.path, data, mime);
			written += 1;
		} catch (cause) {
			failures.push({
				path: output.path,
				reason: cause instanceof Error ? cause.message : String(cause)
			});
		}

		// Yield so progress repaints and a cancel can land between files.
		await new Promise((resolve) => setTimeout(resolve, 0));
	}

	onProgress?.(plan.outputs.length, plan.outputs.length, '');
	await sink.finish();

	return { written, failures, cancelled: false };
}

export function supportsDirectoryWrite(): boolean {
	return typeof window !== 'undefined' && 'showDirectoryPicker' in window;
}
