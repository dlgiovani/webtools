/**
 * A minimal ZIP writer, so batch export is one download instead of N.
 *
 * Entries are stored uncompressed: the payloads here are already-compressed images,
 * where deflate costs CPU and saves almost nothing. No ZIP64, so this tops out at
 * 4 GB per archive and 65,535 entries — far beyond what a browser batch will hit.
 */

export interface ZipEntry {
	name: string;
	/** Pinned to `ArrayBuffer` (not `ArrayBufferLike`) so it satisfies `BlobPart`. */
	data: Uint8Array<ArrayBuffer>;
}

const CRC_TABLE = /* @__PURE__ */ (() => {
	const table = new Uint32Array(256);

	for (let index = 0; index < 256; index += 1) {
		let value = index;
		for (let bit = 0; bit < 8; bit += 1) {
			value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
		}
		table[index] = value >>> 0;
	}

	return table;
})();

function crc32(data: Uint8Array<ArrayBuffer>): number {
	let crc = 0xffffffff;
	for (let index = 0; index < data.length; index += 1) {
		crc = CRC_TABLE[(crc ^ data[index]) & 0xff] ^ (crc >>> 8);
	}
	return (crc ^ 0xffffffff) >>> 0;
}

/** ZIP stores timestamps in the 1980-epoch MS-DOS format, at two-second resolution. */
function dosDateTime(date: Date) {
	const time =
		(date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
	const day =
		((Math.max(1980, date.getFullYear()) - 1980) << 9) |
		((date.getMonth() + 1) << 5) |
		date.getDate();

	return { time, day };
}

export function createZip(entries: readonly ZipEntry[], date = new Date()): Blob {
	const encoder = new TextEncoder();
	const { time, day } = dosDateTime(date);

	const body: Uint8Array<ArrayBuffer>[] = [];
	const directory: Uint8Array<ArrayBuffer>[] = [];
	let offset = 0;

	for (const entry of entries) {
		const name = encoder.encode(entry.name);
		const crc = crc32(entry.data);
		const size = entry.data.length;

		const local = new Uint8Array(30 + name.length);
		const localView = new DataView(local.buffer);
		localView.setUint32(0, 0x04034b50, true);
		localView.setUint16(4, 20, true); // version needed
		localView.setUint16(6, 0x0800, true); // flag bit 11: the name is UTF-8
		localView.setUint16(8, 0, true); // method 0: stored
		localView.setUint16(10, time, true);
		localView.setUint16(12, day, true);
		localView.setUint32(14, crc, true);
		localView.setUint32(18, size, true); // compressed size
		localView.setUint32(22, size, true); // uncompressed size
		localView.setUint16(26, name.length, true);
		localView.setUint16(28, 0, true); // extra field length
		local.set(name, 30);

		body.push(local, entry.data);

		const central = new Uint8Array(46 + name.length);
		const centralView = new DataView(central.buffer);
		centralView.setUint32(0, 0x02014b50, true);
		centralView.setUint16(4, 20, true); // version made by
		centralView.setUint16(6, 20, true); // version needed
		centralView.setUint16(8, 0x0800, true);
		centralView.setUint16(10, 0, true);
		centralView.setUint16(12, time, true);
		centralView.setUint16(14, day, true);
		centralView.setUint32(16, crc, true);
		centralView.setUint32(20, size, true);
		centralView.setUint32(24, size, true);
		centralView.setUint16(28, name.length, true);
		centralView.setUint16(30, 0, true); // extra
		centralView.setUint16(32, 0, true); // comment
		centralView.setUint16(34, 0, true); // disk number
		centralView.setUint16(36, 0, true); // internal attributes
		centralView.setUint32(38, 0, true); // external attributes
		centralView.setUint32(42, offset, true);
		central.set(name, 46);

		directory.push(central);
		offset += local.length + size;
	}

	const directorySize = directory.reduce((total, chunk) => total + chunk.length, 0);

	const end = new Uint8Array(22);
	const endView = new DataView(end.buffer);
	endView.setUint32(0, 0x06054b50, true);
	endView.setUint16(4, 0, true); // this disk
	endView.setUint16(6, 0, true); // disk with the directory
	endView.setUint16(8, entries.length, true);
	endView.setUint16(10, entries.length, true);
	endView.setUint32(12, directorySize, true);
	endView.setUint32(16, offset, true);
	endView.setUint16(20, 0, true); // comment length

	return new Blob([...body, ...directory, end], { type: 'application/zip' });
}

/** Keeps two `photo.jpg` inputs from colliding inside one archive. */
export function uniqueNames(names: readonly string[]): string[] {
	const seen = new Map<string, number>();

	return names.map((name) => {
		const count = seen.get(name) ?? 0;
		seen.set(name, count + 1);
		if (count === 0) return name;

		const dot = name.lastIndexOf('.');
		return dot > 0
			? `${name.slice(0, dot)}-${count + 1}${name.slice(dot)}`
			: `${name}-${count + 1}`;
	});
}
