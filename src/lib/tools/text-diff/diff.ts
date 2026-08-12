export type ChangeType = 'equal' | 'add' | 'remove';

export interface DiffLine {
	type: ChangeType;
	text: string;
	/** 1-based line number in the left/right document, or null where the line is absent. */
	left: number | null;
	right: number | null;
}

export interface DiffResult {
	lines: DiffLine[];
	added: number;
	removed: number;
	/** True when the inputs were too large to diff exactly and were compared line-for-line. */
	approximate: boolean;
}

/** Above this many cells the LCS table costs more memory than the result is worth. */
const MAX_CELLS = 4_000_000;

function splitLines(text: string): string[] {
	if (text === '') return [];
	return text.replace(/\r\n?/g, '\n').split('\n');
}

/**
 * Classic LCS diff. Common prefixes and suffixes are stripped first, which is what
 * makes the quadratic middle affordable on the edits people actually make.
 */
export function diffLines(leftText: string, rightText: string): DiffResult {
	const left = splitLines(leftText);
	const right = splitLines(rightText);

	let start = 0;
	while (start < left.length && start < right.length && left[start] === right[start]) {
		start += 1;
	}

	let end = 0;
	while (
		end < left.length - start &&
		end < right.length - start &&
		left[left.length - 1 - end] === right[right.length - 1 - end]
	) {
		end += 1;
	}

	const leftMiddle = left.slice(start, left.length - end);
	const rightMiddle = right.slice(start, right.length - end);

	const lines: DiffLine[] = [];
	for (let index = 0; index < start; index += 1) {
		lines.push({ type: 'equal', text: left[index], left: index + 1, right: index + 1 });
	}

	const approximate = leftMiddle.length * rightMiddle.length > MAX_CELLS;

	if (approximate) {
		// Fall back to a positional comparison rather than allocating a huge table.
		const length = Math.max(leftMiddle.length, rightMiddle.length);
		for (let index = 0; index < length; index += 1) {
			const leftLine = leftMiddle[index];
			const rightLine = rightMiddle[index];

			if (leftLine !== undefined && leftLine === rightLine) {
				lines.push({
					type: 'equal',
					text: leftLine,
					left: start + index + 1,
					right: start + index + 1
				});
				continue;
			}
			if (leftLine !== undefined) {
				lines.push({ type: 'remove', text: leftLine, left: start + index + 1, right: null });
			}
			if (rightLine !== undefined) {
				lines.push({ type: 'add', text: rightLine, left: null, right: start + index + 1 });
			}
		}
	} else {
		const rows = leftMiddle.length + 1;
		const columns = rightMiddle.length + 1;
		const table = new Uint32Array(rows * columns);

		for (let i = leftMiddle.length - 1; i >= 0; i -= 1) {
			for (let j = rightMiddle.length - 1; j >= 0; j -= 1) {
				table[i * columns + j] =
					leftMiddle[i] === rightMiddle[j]
						? table[(i + 1) * columns + j + 1] + 1
						: Math.max(table[(i + 1) * columns + j], table[i * columns + j + 1]);
			}
		}

		let i = 0;
		let j = 0;
		while (i < leftMiddle.length && j < rightMiddle.length) {
			if (leftMiddle[i] === rightMiddle[j]) {
				lines.push({
					type: 'equal',
					text: leftMiddle[i],
					left: start + i + 1,
					right: start + j + 1
				});
				i += 1;
				j += 1;
			} else if (table[(i + 1) * columns + j] >= table[i * columns + j + 1]) {
				lines.push({ type: 'remove', text: leftMiddle[i], left: start + i + 1, right: null });
				i += 1;
			} else {
				lines.push({ type: 'add', text: rightMiddle[j], left: null, right: start + j + 1 });
				j += 1;
			}
		}

		while (i < leftMiddle.length) {
			lines.push({ type: 'remove', text: leftMiddle[i], left: start + i + 1, right: null });
			i += 1;
		}
		while (j < rightMiddle.length) {
			lines.push({ type: 'add', text: rightMiddle[j], left: null, right: start + j + 1 });
			j += 1;
		}
	}

	for (let index = 0; index < end; index += 1) {
		const leftLine = left.length - end + index;
		const rightLine = right.length - end + index;
		lines.push({
			type: 'equal',
			text: left[leftLine],
			left: leftLine + 1,
			right: rightLine + 1
		});
	}

	return {
		lines,
		added: lines.filter((line) => line.type === 'add').length,
		removed: lines.filter((line) => line.type === 'remove').length,
		approximate
	};
}
