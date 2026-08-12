/**
 * An allowlist sanitiser for the live preview.
 *
 * `markdown.ts` escapes raw HTML, so Markdown input is already safe. This is the
 * layer for HTML *input*, which a visitor may have taken from anywhere. Everything
 * not explicitly allowed is dropped: an allowlist fails closed, a blocklist fails
 * open the moment a new element or attribute appears.
 */

const ALLOWED_TAGS = new Set([
	'A', 'ABBR', 'ARTICLE', 'ASIDE', 'B', 'BLOCKQUOTE', 'BR', 'CAPTION', 'CITE',
	'CODE', 'DD', 'DEL', 'DFN', 'DIV', 'DL', 'DT', 'EM', 'FIGCAPTION', 'FIGURE',
	'FOOTER', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'HEADER', 'HR', 'I', 'IMG', 'INS',
	'KBD', 'LI', 'MAIN', 'MARK', 'NAV', 'OL', 'P', 'PRE', 'Q', 'S', 'SAMP', 'SECTION',
	'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TABLE', 'TBODY', 'TD', 'TFOOT', 'TH',
	'THEAD', 'TIME', 'TR', 'U', 'UL', 'VAR', 'WBR'
]);

/** Attributes allowed on any permitted element. */
const GLOBAL_ATTRIBUTES = new Set(['title', 'lang', 'dir']);

const ATTRIBUTES_BY_TAG: Record<string, Set<string>> = {
	A: new Set(['href']),
	IMG: new Set(['src', 'alt', 'width', 'height']),
	TD: new Set(['colspan', 'rowspan']),
	TH: new Set(['colspan', 'rowspan', 'scope']),
	OL: new Set(['start', 'reversed']),
	TIME: new Set(['datetime']),
	CODE: new Set(['class'])
};

/** `class` is permitted only on `code`, and only for a language hint. */
function classIsAllowed(tag: string, value: string): boolean {
	return tag === 'CODE' && /^language-[\w-]+$/.test(value.trim());
}

function urlIsAllowed(value: string): boolean {
	// Whitespace and control characters go before the scheme check: `java\nscript:`
	// and `java\tscript:` are both still a javascript URL as far as a browser cares.
	const collapsed = value.replace(/[\s\u0000-\u001F]/g, '').toLowerCase();

	if (collapsed.startsWith('javascript:') || collapsed.startsWith('vbscript:')) return false;
	if (collapsed.startsWith('data:')) return collapsed.startsWith('data:image/');

	return true;
}

/**
 * Returns HTML containing only allowed elements and attributes.
 *
 * Parsing uses `text/html`, which never runs script and does not fetch anything —
 * an `<img onerror>` in the source is inert here because the document is never
 * attached to a browsing context.
 */
export function sanitizeHtml(source: string): string {
	const parsed = new DOMParser().parseFromString(source, 'text/html');
	const walk = (node: Element) => {
		for (const child of Array.from(node.children)) {
			if (!ALLOWED_TAGS.has(child.tagName)) {
				// Keep the text, drop the element: removing a wrapper should not silently
				// delete the words inside it.
				const text = child.textContent ?? '';
				child.replaceWith(parsed.createTextNode(text));
				continue;
			}

			const permitted = ATTRIBUTES_BY_TAG[child.tagName];
			for (const attribute of Array.from(child.attributes)) {
				const name = attribute.name.toLowerCase();

				const allowed =
					name === 'class'
						? classIsAllowed(child.tagName, attribute.value)
						: GLOBAL_ATTRIBUTES.has(name) || permitted?.has(name) === true;

				if (!allowed) {
					child.removeAttribute(attribute.name);
					continue;
				}

				if ((name === 'href' || name === 'src') && !urlIsAllowed(attribute.value)) {
					child.removeAttribute(attribute.name);
				}
			}

			// Links out of the preview should not hand over the referrer or opener.
			if (child.tagName === 'A' && child.hasAttribute('href')) {
				child.setAttribute('rel', 'noopener noreferrer nofollow');
				child.setAttribute('target', '_blank');
			}

			walk(child);
		}
	};

	walk(parsed.body);
	return parsed.body.innerHTML;
}
