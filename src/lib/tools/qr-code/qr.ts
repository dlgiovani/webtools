/**
 * A QR encoder for byte mode, versions 1–10 (21×21 up to 57×57).
 * That reaches 271 bytes at level L and 122 at level H — comfortably past a URL or
 * a short vCard, which is what this tool is for. Version is chosen automatically.
 */

export type EcLevel = 'L' | 'M' | 'Q' | 'H';
export const EC_LEVELS: EcLevel[] = ['L', 'M', 'Q', 'H'];

export const MAX_VERSION = 10;

/* ---- GF(256), primitive polynomial 0x11d ------------------------------- */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);

{
	let value = 1;
	for (let index = 0; index < 255; index += 1) {
		EXP[index] = value;
		LOG[value] = index;
		value <<= 1;
		if (value & 0x100) value ^= 0x11d;
	}
	for (let index = 255; index < 512; index += 1) EXP[index] = EXP[index - 255];
}

const gfMul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

function generatorPolynomial(degree: number): Uint8Array {
	let poly = new Uint8Array([1]);

	for (let step = 0; step < degree; step += 1) {
		const next = new Uint8Array(poly.length + 1);
		for (let index = 0; index < poly.length; index += 1) {
			next[index] ^= poly[index];
			next[index + 1] ^= gfMul(poly[index], EXP[step]);
		}
		poly = next;
	}

	return poly;
}

function errorCorrection(data: Uint8Array, count: number): Uint8Array {
	const generator = generatorPolynomial(count);
	const buffer = new Uint8Array(data.length + count);
	buffer.set(data);

	for (let index = 0; index < data.length; index += 1) {
		const factor = buffer[index];
		if (factor === 0) continue;
		for (let step = 0; step < generator.length; step += 1) {
			buffer[index + step] ^= gfMul(generator[step], factor);
		}
	}

	return buffer.slice(data.length);
}

/* ---- version tables ----------------------------------------------------- */

/** Total codewords (data + error correction) for versions 1–10. */
const TOTAL_CODEWORDS = [26, 44, 70, 100, 134, 172, 196, 242, 292, 346];

/** Per version: [ecPerBlock, group1Blocks, group1Data, group2Blocks, group2Data]. */
const BLOCKS: Record<EcLevel, number[][]> = {
	L: [
		[7, 1, 19, 0, 0],
		[10, 1, 34, 0, 0],
		[15, 1, 55, 0, 0],
		[20, 1, 80, 0, 0],
		[26, 1, 108, 0, 0],
		[18, 2, 68, 0, 0],
		[20, 2, 78, 0, 0],
		[24, 2, 97, 0, 0],
		[30, 2, 116, 0, 0],
		[18, 2, 68, 2, 69]
	],
	M: [
		[10, 1, 16, 0, 0],
		[16, 1, 28, 0, 0],
		[26, 1, 44, 0, 0],
		[18, 2, 32, 0, 0],
		[24, 2, 43, 0, 0],
		[16, 4, 27, 0, 0],
		[18, 4, 31, 0, 0],
		[22, 2, 38, 2, 39],
		[22, 3, 36, 2, 37],
		[26, 4, 43, 1, 44]
	],
	Q: [
		[13, 1, 13, 0, 0],
		[22, 1, 22, 0, 0],
		[18, 2, 17, 0, 0],
		[26, 2, 24, 0, 0],
		[18, 2, 15, 2, 16],
		[24, 4, 19, 0, 0],
		[18, 2, 14, 4, 15],
		[22, 4, 18, 2, 19],
		[20, 4, 16, 4, 17],
		[24, 6, 19, 2, 20]
	],
	H: [
		[17, 1, 9, 0, 0],
		[28, 1, 16, 0, 0],
		[22, 2, 13, 0, 0],
		[16, 4, 9, 0, 0],
		[22, 2, 11, 2, 12],
		[28, 4, 15, 0, 0],
		[26, 4, 13, 1, 14],
		[26, 4, 14, 2, 15],
		[24, 4, 12, 4, 13],
		[28, 6, 15, 2, 16]
	]
};

/** Alignment-pattern centre coordinates per version. */
const ALIGNMENT: number[][] = [
	[],
	[6, 18],
	[6, 22],
	[6, 26],
	[6, 30],
	[6, 34],
	[6, 22, 38],
	[6, 24, 42],
	[6, 26, 46],
	[6, 28, 50]
];

const dataCodewordsFor = (version: number, level: EcLevel) => {
	const [, g1, d1, g2, d2] = BLOCKS[level][version - 1];
	return g1 * d1 + g2 * d2;
};

/** Byte mode uses an 8-bit length below version 10 and 16 bits from version 10 up. */
const lengthBits = (version: number) => (version < 10 ? 8 : 16);

function chooseVersion(byteLength: number, level: EcLevel): number {
	for (let version = 1; version <= MAX_VERSION; version += 1) {
		const capacity = dataCodewordsFor(version, level) * 8;
		if (4 + lengthBits(version) + byteLength * 8 <= capacity) return version;
	}
	throw new Error('Too much data for a version-10 QR code');
}

/* ---- bit assembly ------------------------------------------------------- */

function buildCodewords(bytes: Uint8Array, version: number, level: EcLevel): Uint8Array {
	const bits: number[] = [];
	const push = (value: number, count: number) => {
		for (let index = count - 1; index >= 0; index -= 1) bits.push((value >> index) & 1);
	};

	push(0b0100, 4); // byte mode
	push(bytes.length, lengthBits(version));
	for (const byte of bytes) push(byte, 8);

	const capacity = dataCodewordsFor(version, level) * 8;
	for (let index = 0; index < 4 && bits.length < capacity; index += 1) bits.push(0);
	while (bits.length % 8 !== 0) bits.push(0);

	const codewords: number[] = [];
	for (let index = 0; index < bits.length; index += 8) {
		codewords.push(bits.slice(index, index + 8).reduce((acc, bit) => (acc << 1) | bit, 0));
	}

	// The spec's alternating filler, applied until the data capacity is met.
	const padding = [0xec, 0x11];
	let padIndex = 0;
	while (codewords.length < dataCodewordsFor(version, level)) {
		codewords.push(padding[padIndex % 2]);
		padIndex += 1;
	}

	return new Uint8Array(codewords);
}

/** Splits into blocks, adds each block's ECC, then interleaves both as the spec requires. */
function interleave(data: Uint8Array, version: number, level: EcLevel): Uint8Array {
	const [ecCount, group1, size1, group2, size2] = BLOCKS[level][version - 1];

	const blocks: Uint8Array[] = [];
	let offset = 0;
	for (let index = 0; index < group1; index += 1) {
		blocks.push(data.slice(offset, offset + size1));
		offset += size1;
	}
	for (let index = 0; index < group2; index += 1) {
		blocks.push(data.slice(offset, offset + size2));
		offset += size2;
	}

	const ecBlocks = blocks.map((block) => errorCorrection(block, ecCount));

	const result: number[] = [];
	const longest = Math.max(...blocks.map((block) => block.length));
	for (let index = 0; index < longest; index += 1) {
		for (const block of blocks) if (index < block.length) result.push(block[index]);
	}
	for (let index = 0; index < ecCount; index += 1) {
		for (const block of ecBlocks) result.push(block[index]);
	}

	return new Uint8Array(result);
}

/* ---- matrix ------------------------------------------------------------- */

type Grid = Uint8Array[];

function blankGrid(size: number): Grid {
	return Array.from({ length: size }, () => new Uint8Array(size));
}

function placeFunctionPatterns(matrix: Grid, reserved: Grid, version: number) {
	const size = matrix.length;

	const finder = (top: number, left: number) => {
		for (let row = -1; row <= 7; row += 1) {
			for (let column = -1; column <= 7; column += 1) {
				const r = top + row;
				const c = left + column;
				if (r < 0 || c < 0 || r >= size || c >= size) continue;

				const onRing = row === 0 || row === 6 || column === 0 || column === 6;
				const inCore = row >= 2 && row <= 4 && column >= 2 && column <= 4;
				const inside = row >= 0 && row <= 6 && column >= 0 && column <= 6;

				matrix[r][c] = inside && (onRing || inCore) ? 1 : 0;
				reserved[r][c] = 1;
			}
		}
	};

	finder(0, 0);
	finder(0, size - 7);
	finder(size - 7, 0);

	// Timing patterns run between the finders on row and column 6.
	for (let index = 8; index < size - 8; index += 1) {
		const bit = index % 2 === 0 ? 1 : 0;
		matrix[6][index] = bit;
		reserved[6][index] = 1;
		matrix[index][6] = bit;
		reserved[index][6] = 1;
	}

	const centres = ALIGNMENT[version - 1];
	for (const row of centres) {
		for (const column of centres) {
			// Skip the three that would sit on top of a finder pattern.
			const nearFinder =
				(row === 6 && column === 6) ||
				(row === 6 && column === size - 7) ||
				(row === size - 7 && column === 6);
			if (nearFinder) continue;

			for (let dr = -2; dr <= 2; dr += 1) {
				for (let dc = -2; dc <= 2; dc += 1) {
					const ring = Math.max(Math.abs(dr), Math.abs(dc));
					matrix[row + dr][column + dc] = ring === 1 ? 0 : 1;
					reserved[row + dr][column + dc] = 1;
				}
			}
		}
	}

	// Format information areas, reserved now and filled after masking.
	for (let index = 0; index <= 8; index += 1) {
		if (index !== 6) {
			reserved[8][index] = 1;
			reserved[index][8] = 1;
		}
	}
	for (let index = 0; index < 8; index += 1) {
		reserved[8][size - 1 - index] = 1;
		reserved[size - 1 - index][8] = 1;
	}

	// The module that is always dark.
	matrix[size - 8][8] = 1;
	reserved[size - 8][8] = 1;

	if (version >= 7) {
		for (let index = 0; index < 18; index += 1) {
			const row = Math.floor(index / 3);
			const column = index % 3;
			reserved[row][size - 11 + column] = 1;
			reserved[size - 11 + column][row] = 1;
		}
	}
}

function placeData(matrix: Grid, reserved: Grid, codewords: Uint8Array) {
	const size = matrix.length;
	let bitIndex = 0;
	let upward = true;

	for (let right = size - 1; right > 0; right -= 2) {
		// Column 6 is the vertical timing pattern and is stepped over entirely.
		if (right === 6) right = 5;

		for (let step = 0; step < size; step += 1) {
			const row = upward ? size - 1 - step : step;

			for (let offset = 0; offset < 2; offset += 1) {
				const column = right - offset;
				if (reserved[row][column]) continue;

				let bit = 0;
				if (bitIndex < codewords.length * 8) {
					bit = (codewords[bitIndex >> 3] >> (7 - (bitIndex & 7))) & 1;
				}
				matrix[row][column] = bit;
				bitIndex += 1;
			}
		}

		upward = !upward;
	}
}

const MASKS: ((row: number, column: number) => boolean)[] = [
	(r, c) => (r + c) % 2 === 0,
	(r) => r % 2 === 0,
	(_r, c) => c % 3 === 0,
	(r, c) => (r + c) % 3 === 0,
	(r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
	(r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
	(r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
	(r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
];

function penalty(matrix: Grid): number {
	const size = matrix.length;
	let score = 0;

	// Rule 1 — runs of five or more identical modules.
	const runScore = (get: (a: number, b: number) => number) => {
		let total = 0;
		for (let a = 0; a < size; a += 1) {
			let run = 1;
			for (let b = 1; b < size; b += 1) {
				if (get(a, b) === get(a, b - 1)) {
					run += 1;
				} else {
					if (run >= 5) total += 3 + (run - 5);
					run = 1;
				}
			}
			if (run >= 5) total += 3 + (run - 5);
		}
		return total;
	};
	score += runScore((r, c) => matrix[r][c]);
	score += runScore((c, r) => matrix[r][c]);

	// Rule 2 — every 2×2 block of one colour.
	for (let row = 0; row < size - 1; row += 1) {
		for (let column = 0; column < size - 1; column += 1) {
			const value = matrix[row][column];
			if (
				value === matrix[row][column + 1] &&
				value === matrix[row + 1][column] &&
				value === matrix[row + 1][column + 1]
			) {
				score += 3;
			}
		}
	}

	// Rule 3 — finder-like 1:1:3:1:1 sequences with four light modules beside them.
	const patternA = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
	const patternB = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
	const matches = (get: (index: number) => number, at: number, pattern: number[]) =>
		pattern.every((bit, index) => get(at + index) === bit);

	for (let line = 0; line < size; line += 1) {
		for (let start = 0; start <= size - 11; start += 1) {
			const row = (index: number) => matrix[line][index];
			const column = (index: number) => matrix[index][line];
			if (matches(row, start, patternA) || matches(row, start, patternB)) score += 40;
			if (matches(column, start, patternA) || matches(column, start, patternB)) score += 40;
		}
	}

	// Rule 4 — deviation from an even split of dark and light.
	let dark = 0;
	for (const row of matrix) for (const value of row) dark += value;
	const percent = (dark * 100) / (size * size);
	score += Math.floor(Math.abs(percent - 50) / 5) * 10;

	return score;
}

function formatBits(level: EcLevel, mask: number): number {
	const levelBits: Record<EcLevel, number> = { L: 0b01, M: 0b00, Q: 0b11, H: 0b10 };
	const data = (levelBits[level] << 3) | mask;

	let remainder = data << 10;
	for (let bit = 14; bit >= 10; bit -= 1) {
		if ((remainder >> bit) & 1) remainder ^= 0x537 << (bit - 10);
	}

	return ((data << 10) | remainder) ^ 0x5412;
}

function versionBits(version: number): number {
	let remainder = version << 12;
	for (let bit = 17; bit >= 12; bit -= 1) {
		if ((remainder >> bit) & 1) remainder ^= 0x1f25 << (bit - 12);
	}
	return (version << 12) | remainder;
}

/** Module positions for the first format copy, in the order the spec fills them. */
const FORMAT_COPY_1: [number, number][] = [
	[8, 0],
	[8, 1],
	[8, 2],
	[8, 3],
	[8, 4],
	[8, 5],
	[8, 7],
	[8, 8],
	[7, 8],
	[5, 8],
	[4, 8],
	[3, 8],
	[2, 8],
	[1, 8],
	[0, 8]
];

function applyFormat(matrix: Grid, level: EcLevel, mask: number) {
	const size = matrix.length;
	const bits = formatBits(level, mask);

	// Format modules are written most-significant bit first, so slot p carries bit 14 - p.
	const bit = (position: number) => (bits >> (14 - position)) & 1;

	FORMAT_COPY_1.forEach(([row, column], position) => {
		matrix[row][column] = bit(position);
	});

	// The second copy splits 7 + 8, not 8 + 7: row `size - 8` of column 8 is the
	// always-dark module and must not be written over.
	for (let position = 0; position <= 6; position += 1) {
		matrix[size - 1 - position][8] = bit(position);
	}
	for (let position = 7; position <= 14; position += 1) {
		matrix[8][size - 15 + position] = bit(position);
	}
}

function applyVersion(matrix: Grid, version: number) {
	if (version < 7) return;

	const size = matrix.length;
	const bits = versionBits(version);

	for (let index = 0; index < 18; index += 1) {
		const value = (bits >> index) & 1;
		const row = Math.floor(index / 3);
		const column = index % 3;
		matrix[row][size - 11 + column] = value;
		matrix[size - 11 + column][row] = value;
	}
}

export interface QrResult {
	/** Row-major modules; `true` is dark. Excludes the quiet zone. */
	modules: boolean[][];
	size: number;
	version: number;
	level: EcLevel;
	mask: number;
}

/** `forceMask` exists so a test can reproduce a specific encoder's output exactly. */
export function encodeQr(text: string, level: EcLevel = 'M', forceMask?: number): QrResult {
	const bytes = new TextEncoder().encode(text);
	const version = chooseVersion(bytes.length, level);
	const size = 21 + (version - 1) * 4;

	const codewords = interleave(buildCodewords(bytes, version, level), version, level);

	const base = blankGrid(size);
	const reserved = blankGrid(size);
	placeFunctionPatterns(base, reserved, version);
	placeData(base, reserved, codewords);

	let best: { grid: Grid; mask: number; score: number } | null = null;

	for (let mask = 0; mask < 8; mask += 1) {
		if (forceMask !== undefined && mask !== forceMask) continue;
		const candidate = base.map((row) => row.slice());

		for (let row = 0; row < size; row += 1) {
			for (let column = 0; column < size; column += 1) {
				if (!reserved[row][column] && MASKS[mask](row, column)) {
					candidate[row][column] ^= 1;
				}
			}
		}

		applyFormat(candidate, level, mask);
		applyVersion(candidate, version);

		const score = penalty(candidate);
		if (!best || score < best.score) best = { grid: candidate, mask, score };
	}

	const chosen = best!;
	return {
		modules: chosen.grid.map((row) => Array.from(row, (value) => value === 1)),
		size,
		version,
		level,
		mask: chosen.mask
	};
}

/** How many bytes still fit at this level, for a live capacity readout. */
export function capacityFor(level: EcLevel): number {
	return dataCodewordsFor(MAX_VERSION, level) - (lengthBits(MAX_VERSION) + 4) / 8;
}

export function toSvg(result: QrResult, moduleSize = 8, quietZone = 4): string {
	const span = result.size + quietZone * 2;
	const dimension = span * moduleSize;

	const path: string[] = [];
	for (let row = 0; row < result.size; row += 1) {
		for (let column = 0; column < result.size; column += 1) {
			if (!result.modules[row][column]) continue;
			path.push(`M${(column + quietZone) * moduleSize} ${(row + quietZone) * moduleSize}h${moduleSize}v${moduleSize}h-${moduleSize}z`);
		}
	}

	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${dimension}" height="${dimension}" viewBox="0 0 ${dimension} ${dimension}" shape-rendering="crispEdges">`,
		`<rect width="${dimension}" height="${dimension}" fill="#ffffff"/>`,
		`<path fill="#000000" d="${path.join('')}"/>`,
		'</svg>'
	].join('');
}
