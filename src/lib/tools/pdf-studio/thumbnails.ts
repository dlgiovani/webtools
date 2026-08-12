import * as pdfjs from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { PDFDocumentProxy } from 'pdfjs-dist';

/**
 * Thumbnail rendering, kept apart from the editing logic in `pdf.ts`.
 *
 * pdf.js renders; pdf-lib rewrites. Neither is much good at the other's job, and
 * keeping them in separate modules stops the heavy renderer being pulled in by code
 * that only wants to assemble a document.
 */

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** Long edge of a rendered thumbnail, in CSS pixels. */
const THUMBNAIL_SIZE = 220;

const documents = new Map<string, Promise<PDFDocumentProxy>>();

export function openForRender(id: string, bytes: Uint8Array<ArrayBuffer>): Promise<PDFDocumentProxy> {
	const existing = documents.get(id);
	if (existing) return existing;

	// pdf.js takes ownership of the buffer it is handed, so give it a copy —
	// otherwise the bytes pdf-lib needs later come back detached.
	const task = pdfjs.getDocument({ data: bytes.slice() }).promise;
	documents.set(id, task);
	return task;
}

export async function renderThumbnail(
	id: string,
	bytes: Uint8Array<ArrayBuffer>,
	pageIndex: number
): Promise<string | null> {
	try {
		const document_ = await openForRender(id, bytes);
		const page = await document_.getPage(pageIndex + 1);

		const base = page.getViewport({ scale: 1 });
		const scale = THUMBNAIL_SIZE / Math.max(base.width, base.height);
		const viewport = page.getViewport({ scale });

		const canvas = document.createElement('canvas');
		canvas.width = Math.ceil(viewport.width);
		canvas.height = Math.ceil(viewport.height);

		const context = canvas.getContext('2d');
		if (!context) return null;

		await page.render({ canvas, canvasContext: context, viewport }).promise;
		return canvas.toDataURL('image/png');
	} catch {
		// A page that will not render should not stop the rest of the document
		// appearing; the card falls back to a plain placeholder.
		return null;
	}
}

export async function releaseAll() {
	for (const pending of documents.values()) {
		try {
			(await pending).destroy();
		} catch {
			// Already gone.
		}
	}
	documents.clear();
}
