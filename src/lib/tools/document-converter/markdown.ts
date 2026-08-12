/**
 * Markdown ↔ HTML ↔ plain text, written by hand.
 *
 * **Raw HTML in Markdown is escaped, not passed through.** Most Markdown tools allow
 * it; this one does not, on purpose. The converted result is rendered as a live
 * preview, so passing raw HTML through would let any document a visitor opens run
 * script in their page. Escaping makes the preview safe by construction rather than
 * by remembering to sanitise. `sanitize.ts` is the second layer, for HTML *input*.
 */

export function escapeHtml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

/** Blocks a `javascript:` or `data:` URL from reaching an `href` or `src`. */
function safeUrl(url: string): string {
	const trimmed = url.trim();

	// Whitespace and control characters are stripped before the scheme check, because
	// `java\nscript:` and `java\tscript:` are still a javascript URL to a browser.
	const collapsed = trimmed.replace(/[\s\u0000-\u001F]/g, '').toLowerCase();

	if (collapsed.startsWith('javascript:') || collapsed.startsWith('vbscript:')) return '';
	if (collapsed.startsWith('data:') && !collapsed.startsWith('data:image/')) return '';

	return trimmed;
}

/* ---- inline ------------------------------------------------------------- */

function inline(source: string): string {
	// Code spans are lifted out first so nothing inside them is interpreted. The
	// placeholder uses NUL, which cannot appear in the escaped text around it.
	const codes: string[] = [];
	let text = source.replace(/`([^`]+)`/g, (_, code: string) => {
		codes.push(`<code>${escapeHtml(code)}</code>`);
		return `\u0000${codes.length - 1}\u0000`;
	});

	text = escapeHtml(text);

	text = text.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (whole, alt, url, title) => {
		const href = safeUrl(url);
		if (!href) return escapeHtml(whole);
		const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
		return `<img src="${escapeHtml(href)}" alt="${escapeHtml(alt)}"${titleAttr} />`;
	});

	text = text.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, (whole, label, url, title) => {
		const href = safeUrl(url);
		if (!href) return escapeHtml(whole);
		const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
		return `<a href="${escapeHtml(href)}"${titleAttr}>${label}</a>`;
	});

	// Autolinks: the angle brackets survived escaping as entities.
	text = text.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, (whole, url: string) => {
		const href = safeUrl(url);
		return href ? `<a href="${escapeHtml(href)}">${escapeHtml(href)}</a>` : whole;
	});

	text = text.replace(/~~([^~]+)~~/g, '<del>$1</del>');
	text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
	text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
	text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
	text = text.replace(/(^|[^\w])_([^_\n]+)_/g, '$1<em>$2</em>');

	// Two trailing spaces mean a hard break.
	text = text.replace(/ {2}$/gm, '<br />');

	return text.replace(/\u0000(\d+)\u0000/g, (_, index: string) => codes[Number(index)]);
}

/* ---- blocks ------------------------------------------------------------- */

interface ListLine {
	indent: number;
	ordered: boolean;
	content: string;
}

function parseListLine(line: string): ListLine | null {
	const match = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
	if (!match) return null;
	return {
		indent: match[1].replace(/\t/g, '  ').length,
		ordered: /\d/.test(match[2]),
		content: match[3]
	};
}

/** Renders a run of list lines, recursing on deeper indentation. */
function renderList(lines: ListLine[], at: number, indent: number): [string, number] {
	const ordered = lines[at].ordered;
	const items: string[] = [];
	let index = at;

	while (index < lines.length && lines[index].indent >= indent) {
		if (lines[index].indent > indent) {
			const [nested, next] = renderList(lines, index, lines[index].indent);
			if (items.length > 0) items[items.length - 1] += nested;
			index = next;
			continue;
		}

		if (lines[index].ordered !== ordered) break;
		items.push(inline(lines[index].content));
		index += 1;
	}

	const tag = ordered ? 'ol' : 'ul';
	return [`<${tag}>\n${items.map((item) => `<li>${item}</li>`).join('\n')}\n</${tag}>\n`, index];
}

function renderTable(rows: string[]): string {
	const cells = (row: string) =>
		row
			.replace(/^\||\|$/g, '')
			.split('|')
			.map((cell) => cell.trim());

	const header = cells(rows[0]);
	const body = rows.slice(2).map(cells);

	const head = `<thead><tr>${header.map((cell) => `<th>${inline(cell)}</th>`).join('')}</tr></thead>`;
	const rest = body
		.map((row) => `<tr>${row.map((cell) => `<td>${inline(cell)}</td>`).join('')}</tr>`)
		.join('\n');

	return `<table>\n${head}\n<tbody>\n${rest}\n</tbody>\n</table>\n`;
}

export function markdownToHtml(source: string): string {
	const lines = source.replace(/\r\n?/g, '\n').split('\n');
	const out: string[] = [];
	let at = 0;

	while (at < lines.length) {
		const line = lines[at];

		if (line.trim() === '') {
			at += 1;
			continue;
		}

		// Fenced code
		const fence = /^```\s*([\w-]*)\s*$/.exec(line);
		if (fence) {
			const body: string[] = [];
			at += 1;
			while (at < lines.length && !/^```/.test(lines[at])) {
				body.push(lines[at]);
				at += 1;
			}
			at += 1;
			const language = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : '';
			out.push(`<pre><code${language}>${escapeHtml(body.join('\n'))}</code></pre>`);
			continue;
		}

		const heading = /^(#{1,6})\s+(.*)$/.exec(line);
		if (heading) {
			const level = heading[1].length;
			out.push(`<h${level}>${inline(heading[2].replace(/\s+#+\s*$/, ''))}</h${level}>`);
			at += 1;
			continue;
		}

		if (/^\s{0,3}([-*_])\s*(\1\s*){2,}$/.test(line)) {
			out.push('<hr />');
			at += 1;
			continue;
		}

		// Table: a header row followed by a separator of dashes
		if (line.includes('|') && at + 1 < lines.length && /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(lines[at + 1])) {
			const rows: string[] = [];
			while (at < lines.length && lines[at].includes('|')) {
				rows.push(lines[at]);
				at += 1;
			}
			out.push(renderTable(rows));
			continue;
		}

		if (/^\s*>/.test(line)) {
			const body: string[] = [];
			while (at < lines.length && /^\s*>/.test(lines[at])) {
				body.push(lines[at].replace(/^\s*>\s?/, ''));
				at += 1;
			}
			out.push(`<blockquote>\n${markdownToHtml(body.join('\n'))}</blockquote>`);
			continue;
		}

		if (parseListLine(line)) {
			const collected: ListLine[] = [];
			while (at < lines.length) {
				const parsed = parseListLine(lines[at]);
				if (!parsed) break;
				collected.push(parsed);
				at += 1;
			}
			const [html] = renderList(collected, 0, collected[0].indent);
			out.push(html);
			continue;
		}

		// Paragraph: everything up to a blank line or the start of another block
		const paragraph: string[] = [];
		while (
			at < lines.length &&
			lines[at].trim() !== '' &&
			!/^(#{1,6}\s|```|\s*>)/.test(lines[at]) &&
			!parseListLine(lines[at])
		) {
			paragraph.push(lines[at]);
			at += 1;
		}
		if (paragraph.length > 0) out.push(`<p>${inline(paragraph.join('\n'))}</p>`);
	}

	return out.join('\n') + '\n';
}

/* ---- HTML → Markdown ---------------------------------------------------- */

const BLOCK_TAGS = new Set([
	'P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI',
	'BLOCKQUOTE', 'PRE', 'TABLE', 'TR', 'HR', 'SECTION', 'ARTICLE', 'HEADER', 'FOOTER'
]);

function fromNode(node: Node, depth: number): string {
	if (node.nodeType === Node.TEXT_NODE) {
		return (node.textContent ?? '').replace(/\s+/g, ' ');
	}

	if (node.nodeType !== Node.ELEMENT_NODE) return '';

	const element = node as Element;
	const tag = element.tagName;
	const children = () =>
		Array.from(element.childNodes)
			.map((child) => fromNode(child, depth))
			.join('');

	switch (tag) {
		case 'SCRIPT':
		case 'STYLE':
		case 'NOSCRIPT':
			return '';
		case 'BR':
			return '  \n';
		case 'HR':
			return '\n---\n\n';
		case 'H1':
		case 'H2':
		case 'H3':
		case 'H4':
		case 'H5':
		case 'H6':
			return `\n${'#'.repeat(Number(tag[1]))} ${children().trim()}\n\n`;
		case 'STRONG':
		case 'B':
			return `**${children().trim()}**`;
		case 'EM':
		case 'I':
			return `*${children().trim()}*`;
		case 'DEL':
		case 'S':
			return `~~${children().trim()}~~`;
		case 'CODE':
			// A `code` inside `pre` is handled by the PRE branch.
			return element.parentElement?.tagName === 'PRE' ? children() : `\`${children()}\``;
		case 'PRE': {
			const language = element.querySelector('code')?.className.match(/language-([\w-]+)/)?.[1] ?? '';
			return `\n\`\`\`${language}\n${element.textContent ?? ''}\n\`\`\`\n\n`;
		}
		case 'A': {
			const href = safeUrl(element.getAttribute('href') ?? '');
			const label = children().trim();
			return href ? `[${label}](${href})` : label;
		}
		case 'IMG': {
			const src = safeUrl(element.getAttribute('src') ?? '');
			const alt = element.getAttribute('alt') ?? '';
			return src ? `![${alt}](${src})` : '';
		}
		case 'BLOCKQUOTE':
			return `\n${children()
				.trim()
				.split('\n')
				.map((line) => `> ${line}`)
				.join('\n')}\n\n`;
		case 'UL':
		case 'OL': {
			const ordered = tag === 'OL';
			const items = Array.from(element.children)
				.filter((child) => child.tagName === 'LI')
				.map((child, index) => {
					const marker = ordered ? `${index + 1}.` : '-';
					const body = fromNode(child, depth + 1).trim();
					const indent = '  '.repeat(depth);
					// Continuation lines of a wrapped item line up under its text.
					return `${indent}${marker} ${body.replace(/\n(?!$)/g, `\n${indent}  `)}`;
				});
			return `\n${items.join('\n')}\n\n`;
		}
		case 'LI':
			return children();
		case 'TABLE': {
			const rows = Array.from(element.querySelectorAll('tr'));
			if (rows.length === 0) return '';

			const render = (row: Element) =>
				`| ${Array.from(row.children)
					.map((cell) => fromNode(cell, depth).trim().replace(/\|/g, '\\|'))
					.join(' | ')} |`;

			const header = render(rows[0]);
			const width = rows[0].children.length;
			const divider = `|${' --- |'.repeat(width)}`;
			const body = rows.slice(1).map(render).join('\n');
			return `\n${header}\n${divider}\n${body}\n\n`;
		}
		case 'P':
			return `\n${children().trim()}\n\n`;
		default:
			return BLOCK_TAGS.has(tag) ? `\n${children()}\n` : children();
	}
}

export function htmlToMarkdown(source: string): string {
	// `text/html` parsing never executes anything, and the result is only walked.
	const parsed = new DOMParser().parseFromString(source, 'text/html');
	const body = parsed.body;

	// Trailing whitespace is stripped *before* blank runs are collapsed: a line of
	// spaces only becomes an empty line once it is trimmed, and collapsing first
	// would leave those newly-blank lines behind.
	return fromNode(body, 0)
		.replace(/[ \t]+$/gm, '')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export function htmlToText(source: string): string {
	const parsed = new DOMParser().parseFromString(source, 'text/html');
	for (const node of parsed.querySelectorAll('script, style, noscript')) node.remove();
	return (parsed.body.textContent ?? '').replace(/\n{3,}/g, '\n\n').trim();
}

export function textToHtml(source: string): string {
	return source
		.replace(/\r\n?/g, '\n')
		.split(/\n{2,}/)
		.filter((block) => block.trim() !== '')
		.map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br />')}</p>`)
		.join('\n');
}
