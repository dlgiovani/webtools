import { PDFDocument, degrees } from 'pdf-lib';

/**
 * PDF editing. Two libraries, each for what it is good at: pdf.js renders the page
 * thumbnails, pdf-lib rewrites the document.
 *
 * The working state is a flat list of page references. Every operation — reorder,
 * rotate, delete, split, merge — is a manipulation of that list, so the whole editing
 * model is array logic and only the final export touches PDF structure.
 */

export type Quarter = 0 | 90 | 180 | 270;

export interface SourceDoc {
	id: string;
	name: string;
	bytes: Uint8Array<ArrayBuffer>;
	pageCount: number;
}

export interface PageRef {
	id: string;
	docId: string;
	/** 0-based index inside its own document. */
	index: number;
	/** Extra rotation applied on top of whatever the page already carries. */
	rotation: Quarter;
	label: string;
}

export async function readDocument(file: File): Promise<SourceDoc> {
	const bytes = new Uint8Array(await file.arrayBuffer());

	// Parsed once here purely to learn the page count and to reject unreadable files
	// early, rather than failing later during export.
	const probe = await PDFDocument.load(bytes, { ignoreEncryption: true });

	return {
		id: crypto.randomUUID(),
		name: file.name,
		bytes,
		pageCount: probe.getPageCount()
	};
}

export function pagesOf(doc: SourceDoc): PageRef[] {
	return Array.from({ length: doc.pageCount }, (_, index) => ({
		id: crypto.randomUUID(),
		docId: doc.id,
		index,
		rotation: 0 as Quarter,
		label: `${doc.name} · ${index + 1}`
	}));
}

export function turn(rotation: Quarter, direction: -1 | 1): Quarter {
	return ((((rotation + direction * 90) % 360) + 360) % 360) as Quarter;
}

export function move(pages: PageRef[], from: number, to: number): PageRef[] {
	if (to < 0 || to >= pages.length || from === to) return pages;
	const next = [...pages];
	const [page] = next.splice(from, 1);
	next.splice(to, 0, page);
	return next;
}

/* ---- building output ---------------------------------------------------- */

/**
 * Assembles the chosen pages, in order, into one document.
 *
 * One `copyPages` call per reference, appended as we go. Batching the copies per
 * source would let pdf-lib share embedded resources between them, but then the pages
 * arrive grouped by source and have to be shuffled into the requested order
 * afterwards — and a page listed twice needs a second copy anyway. Copying in order
 * is plainly correct; the cost is that a font shared across pages may be embedded
 * more than once.
 */
export async function buildPdf(
	docs: readonly SourceDoc[],
	pages: readonly PageRef[]
): Promise<Uint8Array<ArrayBuffer>> {
	const output = await PDFDocument.create();
	const loaded = new Map<string, PDFDocument>();

	for (const reference of pages) {
		let source = loaded.get(reference.docId);

		if (!source) {
			const doc = docs.find((candidate) => candidate.id === reference.docId);
			if (!doc) continue;
			source = await PDFDocument.load(doc.bytes, { ignoreEncryption: true });
			loaded.set(reference.docId, source);
		}

		if (reference.index >= source.getPageCount()) continue;

		const [copy] = await output.copyPages(source, [reference.index]);

		// The reference's rotation is additional to whatever the page already had.
		if (reference.rotation !== 0) {
			copy.setRotation(degrees((copy.getRotation().angle + reference.rotation) % 360));
		}

		output.addPage(copy);
	}

	return new Uint8Array(await output.save());
}

export type SplitMode = 'single' | 'each' | 'ranges';

export interface SplitPart {
	name: string;
	bytes: Uint8Array<ArrayBuffer>;
}

/** Parses `1-3, 5, 8-10` into zero-based index groups, clamped to the page count. */
export function parseRanges(text: string, total: number): number[][] {
	const groups: number[][] = [];

	for (const chunk of text.split(',')) {
		const trimmed = chunk.trim();
		if (trimmed === '') continue;

		const match = /^(\d+)\s*(?:-\s*(\d+))?$/.exec(trimmed);
		if (!match) continue;

		const from = Math.max(1, Number(match[1]));
		const to = match[2] ? Number(match[2]) : from;
		if (to < from) continue;

		const indices: number[] = [];
		for (let page = from; page <= Math.min(to, total); page += 1) indices.push(page - 1);
		if (indices.length > 0) groups.push(indices);
	}

	return groups;
}

export async function splitPdf(
	docs: readonly SourceDoc[],
	pages: readonly PageRef[],
	mode: SplitMode,
	ranges: string,
	baseName: string
): Promise<SplitPart[]> {
	if (mode === 'single') {
		return [{ name: `${baseName}.pdf`, bytes: await buildPdf(docs, pages) }];
	}

	if (mode === 'each') {
		const parts: SplitPart[] = [];
		for (const [position, page] of pages.entries()) {
			parts.push({
				name: `${baseName}-${String(position + 1).padStart(3, '0')}.pdf`,
				bytes: await buildPdf(docs, [page])
			});
		}
		return parts;
	}

	const groups = parseRanges(ranges, pages.length);
	const parts: SplitPart[] = [];

	for (const [position, indices] of groups.entries()) {
		const slice = indices.map((index) => pages[index]).filter(Boolean);
		if (slice.length === 0) continue;
		parts.push({
			name: `${baseName}-${position + 1}.pdf`,
			bytes: await buildPdf(docs, slice)
		});
	}

	return parts;
}
