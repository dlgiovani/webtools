/**
 * Expands a URL pattern into the concrete list of URLs it stands for.
 *
 * This is range expansion, not a regular expression. A regex *matches* text; it
 * cannot *generate* it — the set of strings a regex accepts is usually infinite, so
 * there is nothing to enumerate. What is wanted here is the shell/`wget` idea:
 *
 *   podcast-ep-[1-19].mp3   → podcast-ep-1.mp3 … podcast-ep-19.mp3
 *   photo-[001-012].jpg     → photo-001.jpg … photo-012.jpg   (padding is kept)
 *   show-{s01,s02}-[1-3].m4a → every combination of the two
 */

/** Hard ceiling on generated URLs, so a typo cannot fire thousands of requests. */
export const MAX_URLS = 500;

export interface Expansion {
	urls: string[];
	/** How many the pattern describes, before the cap is applied. */
	total: number;
	truncated: boolean;
	error: string | null;
}

type Segment =
	| { kind: 'literal'; text: string }
	/** `total` is what the pattern describes; `options` may be cut short by the cap. */
	| { kind: 'choice'; options: string[]; total: number };

function parseRange(body: string): { options: string[]; total: number } | null {
	const match = /^(\d+)-(\d+)$/.exec(body.trim());
	if (!match) return null;

	const [, fromText, toText] = match;
	const from = Number(fromText);
	const to = Number(toText);
	if (!Number.isFinite(from) || !Number.isFinite(to) || to < from) return null;

	// `[001-012]` keeps its width; `[1-19]` does not pad.
	const width = fromText.startsWith('0') ? fromText.length : 0;

	const options: string[] = [];
	for (let value = from; value <= to && options.length <= MAX_URLS; value += 1) {
		options.push(width > 0 ? String(value).padStart(width, '0') : String(value));
	}

	return { options, total: to - from + 1 };
}

function parse(pattern: string): { segments: Segment[]; error: string | null } {
	const segments: Segment[] = [];
	let literal = '';

	const flushLiteral = () => {
		if (literal !== '') {
			segments.push({ kind: 'literal', text: literal });
			literal = '';
		}
	};

	for (let at = 0; at < pattern.length; at += 1) {
		const character = pattern[at];

		if (character === '[' || character === '{') {
			const closer = character === '[' ? ']' : '}';
			const end = pattern.indexOf(closer, at + 1);
			if (end === -1) {
				return { segments: [], error: `unclosed-${character === '[' ? 'bracket' : 'brace'}` };
			}

			const body = pattern.slice(at + 1, end);

			if (character === '[') {
				const range = parseRange(body);
				if (!range) return { segments: [], error: 'bad-range' };
				flushLiteral();
				segments.push({ kind: 'choice', options: range.options, total: range.total });
			} else {
				const options = body.split(',').map((option) => option.trim());
				if (options.length === 0 || options.some((option) => option === '')) {
					return { segments: [], error: 'bad-choice' };
				}
				flushLiteral();
				segments.push({ kind: 'choice', options, total: options.length });
			}

			at = end;
			continue;
		}

		literal += character;
	}

	flushLiteral();
	return { segments, error: null };
}

export function expandPattern(pattern: string): Expansion {
	const { segments, error } = parse(pattern);
	if (error) return { urls: [], total: 0, truncated: false, error };

	const hasChoice = segments.some((segment) => segment.kind === 'choice');
	if (!hasChoice) {
		return { urls: pattern === '' ? [] : [pattern], total: 1, truncated: false, error: null };
	}

	const total = segments.reduce(
		(product, segment) => (segment.kind === 'choice' ? product * segment.total : product),
		1
	);

	let urls: string[] = [''];
	for (const segment of segments) {
		const options = segment.kind === 'literal' ? [segment.text] : segment.options;
		const next: string[] = [];

		for (const prefix of urls) {
			for (const option of options) {
				next.push(prefix + option);
				if (next.length >= MAX_URLS) break;
			}
			if (next.length >= MAX_URLS) break;
		}

		urls = next;
	}

	return { urls, total, truncated: total > urls.length, error: null };
}

/** A safe filename for an expanded URL, used when packing results into a ZIP. */
export function nameFromUrl(raw: string, index: number): string {
	try {
		const parsed = new URL(raw);
		const last = parsed.pathname.split('/').filter(Boolean).pop();
		if (last && last.includes('.')) return decodeURIComponent(last).replace(/[/\\]/g, '_');
	} catch {
		// Fall through to the numbered default.
	}
	return `file-${String(index + 1).padStart(3, '0')}`;
}
