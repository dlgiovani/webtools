export const FORMATS = ['json', 'yaml', 'csv', 'xml'] as const;
export type DataFormat = (typeof FORMATS)[number];

/* ---- scalars ------------------------------------------------------------ */

/** Turns a bare text token into the value it obviously represents. */
function coerce(token: string): unknown {
	const text = token.trim();
	if (text === '') return '';
	if (text === 'true') return true;
	if (text === 'false') return false;
	if (text === 'null' || text === '~') return null;

	// Guard against "007" and "1e5000" losing their meaning by being parsed.
	if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(text)) {
		const value = Number(text);
		if (Number.isFinite(value)) return value;
	}

	return text;
}

function unquote(text: string): string {
	const trimmed = text.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length > 1) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length > 1)
	) {
		const inner = trimmed.slice(1, -1);
		return trimmed[0] === '"'
			? inner.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\\\/g, '\\')
			: inner.replace(/''/g, "'");
	}
	return trimmed;
}

/**
 * YAML flow style — `[]`, `{}`, `[1, two]`, `{a: 1}`. Returns `undefined` when the
 * text is not a well-formed flow collection, so the caller can fall back to a scalar.
 */
function parseFlow(text: string): unknown | undefined {
	const source = text.trim();
	if (!source.startsWith('[') && !source.startsWith('{')) return undefined;

	let at = 0;
	const skipSpace = () => {
		while (at < source.length && /\s/.test(source[at])) at += 1;
	};

	function readToken(stops: string): unknown {
		skipSpace();

		const quote = source[at];
		if (quote === '"' || quote === "'") {
			at += 1;
			let out = '';
			while (at < source.length && source[at] !== quote) {
				if (quote === '"' && source[at] === '\\') {
					at += 1;
					const escaped = source[at];
					out += escaped === 'n' ? '\n' : escaped === 't' ? '\t' : escaped;
				} else {
					out += source[at];
				}
				at += 1;
			}
			at += 1;
			return out;
		}

		const start = at;
		while (at < source.length && !stops.includes(source[at])) at += 1;
		return coerce(source.slice(start, at));
	}

	function readValue(): unknown {
		skipSpace();

		if (source[at] === '[') {
			at += 1;
			const items: unknown[] = [];
			skipSpace();
			if (source[at] === ']') {
				at += 1;
				return items;
			}
			for (;;) {
				items.push(readValue());
				skipSpace();
				if (source[at] === ',') {
					at += 1;
					continue;
				}
				if (source[at] === ']') {
					at += 1;
					return items;
				}
				throw new Error('Malformed flow sequence');
			}
		}

		if (source[at] === '{') {
			at += 1;
			const record: Record<string, unknown> = {};
			skipSpace();
			if (source[at] === '}') {
				at += 1;
				return record;
			}
			for (;;) {
				const key = readToken(':,}');
				skipSpace();
				if (source[at] !== ':') throw new Error('Malformed flow mapping');
				at += 1;
				record[String(key)] = readValue();
				skipSpace();
				if (source[at] === ',') {
					at += 1;
					continue;
				}
				if (source[at] === '}') {
					at += 1;
					return record;
				}
				throw new Error('Malformed flow mapping');
			}
		}

		return readToken(',]}');
	}

	try {
		const value = readValue();
		skipSpace();
		return at === source.length ? value : undefined;
	} catch {
		return undefined;
	}
}

function parseScalar(text: string): unknown {
	const trimmed = text.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length > 1) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length > 1)
	) {
		return unquote(trimmed);
	}

	const flow = parseFlow(trimmed);
	if (flow !== undefined) return flow;

	return coerce(trimmed);
}

/* ---- CSV ---------------------------------------------------------------- */

/** RFC 4180 field splitting: quoted fields may contain commas, newlines and "". */
export function parseCsvRows(text: string): string[][] {
	const rows: string[][] = [];
	let row: string[] = [];
	let field = '';
	let quoted = false;
	let touched = false;

	for (let index = 0; index < text.length; index += 1) {
		const char = text[index];

		if (quoted) {
			if (char === '"') {
				if (text[index + 1] === '"') {
					field += '"';
					index += 1;
				} else {
					quoted = false;
				}
			} else {
				field += char;
			}
			continue;
		}

		if (char === '"') {
			quoted = true;
			touched = true;
		} else if (char === ',') {
			row.push(field);
			field = '';
			touched = true;
		} else if (char === '\n') {
			row.push(field);
			rows.push(row);
			row = [];
			field = '';
			touched = false;
		} else if (char !== '\r') {
			field += char;
			touched = true;
		}
	}

	if (touched || field !== '' || row.length > 0) {
		row.push(field);
		rows.push(row);
	}

	return rows.filter((entry) => entry.length > 1 || entry[0] !== '');
}

function parseCsv(text: string): unknown {
	const rows = parseCsvRows(text);
	if (rows.length === 0) return [];

	const [header, ...body] = rows;
	return body.map((cells) => {
		const record: Record<string, unknown> = {};
		header.forEach((name, index) => {
			record[name.trim() || `column${index + 1}`] = coerce(cells[index] ?? '');
		});
		return record;
	});
}

function csvCell(value: unknown): string {
	const text =
		value === null || value === undefined
			? ''
			: typeof value === 'object'
				? JSON.stringify(value)
				: String(value);

	return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function toCsv(value: unknown): string {
	const rows = Array.isArray(value) ? value : [value];
	if (rows.length === 0) return '';

	// A row that is not an object still needs a column, so give it one called `value`.
	const records: Record<string, unknown>[] = rows.map((row) =>
		row !== null && typeof row === 'object' && !Array.isArray(row)
			? (row as Record<string, unknown>)
			: { value: row }
	);

	// Union of keys in first-seen order, so a ragged dataset still round-trips.
	const header: string[] = [];
	for (const record of records) {
		for (const key of Object.keys(record)) {
			if (!header.includes(key)) header.push(key);
		}
	}

	const lines = [header.map(csvCell).join(',')];
	for (const record of records) {
		lines.push(header.map((key) => csvCell(record[key])).join(','));
	}

	return lines.join('\n');
}

/* ---- YAML --------------------------------------------------------------- */

interface YamlLine {
	indent: number;
	content: string;
}

/** Strips a trailing `# comment`, but not a `#` that sits inside quotes. */
function stripComment(line: string): string {
	let quote: string | null = null;

	for (let index = 0; index < line.length; index += 1) {
		const char = line[index];
		if (quote) {
			if (char === quote) quote = null;
		} else if (char === '"' || char === "'") {
			quote = char;
		} else if (char === '#' && (index === 0 || /\s/.test(line[index - 1]))) {
			return line.slice(0, index);
		}
	}

	return line;
}

function yamlLines(text: string): YamlLine[] {
	return text
		.split(/\r?\n/)
		.map((raw) => {
			const withoutComment = stripComment(raw);
			return {
				indent: withoutComment.length - withoutComment.trimStart().length,
				content: withoutComment.trim()
			};
		})
		.filter((line) => line.content !== '' && line.content !== '---');
}

const isDash = (content: string) => content === '-' || content.startsWith('- ');

/** Collects the lines belonging to a nested block and re-bases their indentation. */
function subBlock(lines: YamlLine[], start: number, parentIndent: number, first?: string) {
	const collected: YamlLine[] = [];
	let index = start;

	while (index < lines.length && lines[index].indent > parentIndent) {
		collected.push(lines[index]);
		index += 1;
	}

	if (first !== undefined) {
		const baseIndent = collected.length > 0 ? collected[0].indent : parentIndent + 2;
		collected.unshift({ indent: baseIndent, content: first });
	}

	return { block: collected, next: index };
}

function parseYamlValue(lines: YamlLine[], start: number, indent: number): [unknown, number] {
	if (start >= lines.length) return [null, start];

	if (isDash(lines[start].content)) {
		const items: unknown[] = [];
		let index = start;

		while (index < lines.length && lines[index].indent === indent && isDash(lines[index].content)) {
			const rest = lines[index].content.replace(/^-\s*/, '');
			index += 1;

			if (rest === '') {
				if (index < lines.length && lines[index].indent > indent) {
					const [value, next] = parseYamlValue(lines, index, lines[index].indent);
					items.push(value);
					index = next;
				} else {
					items.push(null);
				}
			} else if (/^[^:]+:(\s|$)/.test(rest)) {
				// `- key: value` — the item is a map that starts on the dash line itself.
				const { block, next } = subBlock(lines, index, indent, rest);
				const [value] = parseYamlValue(block, 0, block[0].indent);
				items.push(value);
				index = next;
			} else {
				items.push(parseScalar(rest));
			}
		}

		return [items, index];
	}

	const map: Record<string, unknown> = {};
	let index = start;

	while (index < lines.length && lines[index].indent === indent && !isDash(lines[index].content)) {
		const match = /^(.+?):(?:\s+(.*))?$/.exec(lines[index].content);
		if (!match) {
			throw new Error(`Cannot read YAML at "${lines[index].content}"`);
		}

		const key = unquote(match[1]);
		const rest = (match[2] ?? '').trim();
		index += 1;

		if (rest !== '') {
			map[key] = parseScalar(rest);
			continue;
		}

		if (index < lines.length && lines[index].indent > indent) {
			const [value, next] = parseYamlValue(lines, index, lines[index].indent);
			map[key] = value;
			index = next;
		} else if (
			index < lines.length &&
			lines[index].indent === indent &&
			isDash(lines[index].content)
		) {
			// A sequence written flush with its key, which is the common house style.
			const [value, next] = parseYamlValue(lines, index, indent);
			map[key] = value;
			index = next;
		} else {
			map[key] = null;
		}
	}

	return [map, index];
}

function parseYaml(text: string): unknown {
	const lines = yamlLines(text);
	if (lines.length === 0) return null;

	const [value] = parseYamlValue(lines, 0, lines[0].indent);
	return value;
}

function yamlScalar(value: unknown): string {
	if (value === null || value === undefined) return 'null';
	if (typeof value === 'boolean' || typeof value === 'number') return String(value);

	const text = String(value);
	const needsQuotes =
		text === '' ||
		/^[\s]|[\s]$/.test(text) ||
		/^(true|false|null|~|-?\d+(\.\d+)?([eE][+-]?\d+)?)$/.test(text) ||
		/[:#\-?*&!|>'"%@`{}[\],]/.test(text[0] ?? '') ||
		/:\s|\s#/.test(text) ||
		text.includes('\n');

	return needsQuotes
		? `"${text.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n').replace(/\t/g, '\\t')}"`
		: text;
}

function toYaml(value: unknown, depth = 0): string {
	const pad = '  '.repeat(depth);

	if (Array.isArray(value)) {
		if (value.length === 0) return `${pad}[]`;

		return value
			.map((item) => {
				if (item !== null && typeof item === 'object') {
					const nested = toYaml(item, depth + 1);
					// Hoist the first line onto the dash so it reads as one item.
					return `${pad}- ${nested.slice((depth + 1) * 2).replace(/\n/, '\n')}`;
				}
				return `${pad}- ${yamlScalar(item)}`;
			})
			.join('\n');
	}

	if (value !== null && typeof value === 'object') {
		const entries = Object.entries(value as Record<string, unknown>);
		if (entries.length === 0) return `${pad}{}`;

		return entries
			.map(([key, item]) => {
				const name = yamlScalar(key);
				if (item !== null && typeof item === 'object') {
					if (Array.isArray(item) && item.length === 0) return `${pad}${name}: []`;
					if (!Array.isArray(item) && Object.keys(item).length === 0) return `${pad}${name}: {}`;
					return `${pad}${name}:\n${toYaml(item, depth + 1)}`;
				}
				return `${pad}${name}: ${yamlScalar(item)}`;
			})
			.join('\n');
	}

	return `${pad}${yamlScalar(value)}`;
}

/* ---- XML ---------------------------------------------------------------- */

function escapeXml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

/** XML names cannot start with a digit or contain spaces; fall back to `item`. */
function xmlName(key: string): string {
	const cleaned = key.replace(/[^\w.-]/g, '_');
	return /^[A-Za-z_]/.test(cleaned) ? cleaned : `_${cleaned}`;
}

function toXmlBody(value: unknown, name: string, depth: number): string {
	const pad = '  '.repeat(depth);
	const tag = xmlName(name);

	if (Array.isArray(value)) {
		// One element per item, so parsing it back regroups them into an array.
		return value.map((item) => toXmlBody(item, name, depth)).join('\n');
	}

	if (value !== null && typeof value === 'object') {
		const inner = Object.entries(value as Record<string, unknown>)
			.map(([key, item]) => toXmlBody(item, key, depth + 1))
			.join('\n');
		return `${pad}<${tag}>\n${inner}\n${pad}</${tag}>`;
	}

	if (value === null || value === undefined) return `${pad}<${tag}/>`;
	return `${pad}<${tag}>${escapeXml(String(value))}</${tag}>`;
}

function toXml(value: unknown): string {
	const header = '<?xml version="1.0" encoding="UTF-8"?>';

	if (Array.isArray(value)) {
		const inner = value.map((item) => toXmlBody(item, 'item', 1)).join('\n');
		return `${header}\n<root>\n${inner}\n</root>`;
	}

	return `${header}\n${toXmlBody(value, 'root', 0)}`;
}

function elementToValue(element: Element): unknown {
	const children = Array.from(element.children);

	if (children.length === 0) {
		const attributes = Array.from(element.attributes);
		if (attributes.length === 0) return coerce(element.textContent ?? '');

		const record: Record<string, unknown> = {};
		for (const attribute of attributes) record[`@${attribute.name}`] = coerce(attribute.value);
		const text = (element.textContent ?? '').trim();
		if (text !== '') record['#text'] = coerce(text);
		return record;
	}

	const groups = new Map<string, Element[]>();
	for (const child of children) {
		const list = groups.get(child.tagName) ?? [];
		list.push(child);
		groups.set(child.tagName, list);
	}

	const record: Record<string, unknown> = {};
	for (const attribute of Array.from(element.attributes)) {
		record[`@${attribute.name}`] = coerce(attribute.value);
	}
	for (const [name, list] of groups) {
		record[name] = list.length === 1 ? elementToValue(list[0]) : list.map(elementToValue);
	}

	return record;
}

function parseXml(text: string): unknown {
	if (typeof DOMParser === 'undefined') {
		throw new Error('XML parsing needs a browser environment');
	}

	const document = new DOMParser().parseFromString(text, 'application/xml');
	const failure = document.querySelector('parsererror');
	if (failure) throw new Error(failure.textContent?.trim() || 'Invalid XML');

	const root = document.documentElement;
	const children = Array.from(root.children);

	// `<root><item/><item/></root>` came from an array, so give the array back.
	if (children.length > 1 && new Set(children.map((child) => child.tagName)).size === 1) {
		return children.map(elementToValue);
	}

	return elementToValue(root);
}

/* ---- entry points ------------------------------------------------------- */

export function parseData(text: string, format: DataFormat): unknown {
	switch (format) {
		case 'json':
			return JSON.parse(text);
		case 'yaml':
			return parseYaml(text);
		case 'csv':
			return parseCsv(text);
		case 'xml':
			return parseXml(text);
	}
}

export function serialiseData(value: unknown, format: DataFormat): string {
	switch (format) {
		case 'json':
			return JSON.stringify(value, null, 2);
		case 'yaml':
			return toYaml(value);
		case 'csv':
			return toCsv(value);
		case 'xml':
			return toXml(value);
	}
}

export function detectFormat(text: string): DataFormat {
	const trimmed = text.trim();
	if (trimmed === '') return 'json';
	if (trimmed.startsWith('<')) return 'xml';
	if (trimmed.startsWith('{') || trimmed.startsWith('[')) return 'json';

	const firstLine = trimmed.split('\n')[0];
	// A header row with commas and no `key:` pair is the CSV tell.
	if (firstLine.includes(',') && !/^[^,]+:\s/.test(firstLine)) return 'csv';

	return 'yaml';
}
