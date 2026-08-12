/**
 * Reads the EXIF block out of a JPEG and can write the file back without it.
 *
 * Stripping works by dropping metadata segments and copying every other byte
 * through untouched — so the compressed image data is never re-encoded and the
 * picture loses no quality, which re-saving through a canvas would.
 */

export interface ExifEntry {
	/** Dotted path, e.g. `Photo.DateTimeOriginal`. */
	key: string;
	group: 'Image' | 'Photo' | 'GPS' | 'Interop';
	tag: number;
	label: string;
	value: string;
	/** True for tags that identify a person, a place or a device. */
	sensitive: boolean;
}

export interface ExifReport {
	entries: ExifEntry[];
	/** Decimal degrees when the file carries a usable position. */
	coordinates: { latitude: number; longitude: number } | null;
	/** Bytes occupied by metadata segments that stripping would remove. */
	metadataBytes: number;
	hasMetadata: boolean;
}

const IMAGE_TAGS: Record<number, string> = {
	0x010e: 'ImageDescription',
	0x010f: 'Make',
	0x0110: 'Model',
	0x0112: 'Orientation',
	0x011a: 'XResolution',
	0x011b: 'YResolution',
	0x0128: 'ResolutionUnit',
	0x0131: 'Software',
	0x0132: 'DateTime',
	0x013b: 'Artist',
	0x8298: 'Copyright',
	0x8769: 'ExifOffset',
	0x8825: 'GpsOffset'
};

const PHOTO_TAGS: Record<number, string> = {
	0x829a: 'ExposureTime',
	0x829d: 'FNumber',
	0x8822: 'ExposureProgram',
	0x8827: 'ISOSpeedRatings',
	0x9003: 'DateTimeOriginal',
	0x9004: 'DateTimeDigitized',
	0x9201: 'ShutterSpeedValue',
	0x9202: 'ApertureValue',
	0x9204: 'ExposureBiasValue',
	0x9207: 'MeteringMode',
	0x9209: 'Flash',
	0x920a: 'FocalLength',
	0x927c: 'MakerNote',
	0x9286: 'UserComment',
	0xa002: 'PixelXDimension',
	0xa003: 'PixelYDimension',
	0xa005: 'InteropOffset',
	0xa402: 'ExposureMode',
	0xa403: 'WhiteBalance',
	0xa405: 'FocalLengthIn35mmFilm',
	0xa406: 'SceneCaptureType',
	0xa430: 'CameraOwnerName',
	0xa431: 'BodySerialNumber',
	0xa432: 'LensSpecification',
	0xa433: 'LensMake',
	0xa434: 'LensModel',
	0xa435: 'LensSerialNumber'
};

const GPS_TAGS: Record<number, string> = {
	0x0000: 'GPSVersionID',
	0x0001: 'GPSLatitudeRef',
	0x0002: 'GPSLatitude',
	0x0003: 'GPSLongitudeRef',
	0x0004: 'GPSLongitude',
	0x0005: 'GPSAltitudeRef',
	0x0006: 'GPSAltitude',
	0x0007: 'GPSTimeStamp',
	0x0008: 'GPSSatellites',
	0x0012: 'GPSMapDatum',
	0x001d: 'GPSDateStamp'
};

/** Tags that point at a person, a place or a specific piece of hardware. */
const SENSITIVE = new Set([
	'Artist',
	'Copyright',
	'ImageDescription',
	'UserComment',
	'CameraOwnerName',
	'BodySerialNumber',
	'LensSerialNumber',
	'MakerNote',
	'DateTime',
	'DateTimeOriginal',
	'DateTimeDigitized'
]);

const TYPE_SIZES: Record<number, number> = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8 };

interface Reader {
	view: DataView;
	littleEndian: boolean;
	/** Offset of the TIFF header, which every internal pointer is relative to. */
	base: number;
}

function readValue(reader: Reader, at: number): { type: number; values: (number | string)[] } {
	const { view, littleEndian, base } = reader;
	const type = view.getUint16(at + 2, littleEndian);
	const count = view.getUint32(at + 4, littleEndian);
	const size = TYPE_SIZES[type] ?? 1;
	const total = size * count;

	// Values of four bytes or fewer are stored inline instead of via a pointer.
	const start = total <= 4 ? at + 8 : base + view.getUint32(at + 8, littleEndian);
	if (start < 0 || start + total > view.byteLength) return { type, values: [] };

	if (type === 2) {
		let text = '';
		for (let index = 0; index < count; index += 1) {
			const code = view.getUint8(start + index);
			if (code === 0) break;
			text += String.fromCharCode(code);
		}
		return { type, values: [text] };
	}

	const values: number[] = [];
	for (let index = 0; index < count; index += 1) {
		const at2 = start + index * size;
		switch (type) {
			case 1:
			case 7:
				values.push(view.getUint8(at2));
				break;
			case 3:
				values.push(view.getUint16(at2, littleEndian));
				break;
			case 4:
				values.push(view.getUint32(at2, littleEndian));
				break;
			case 9:
				values.push(view.getInt32(at2, littleEndian));
				break;
			case 5:
			case 10: {
				const numerator =
					type === 5 ? view.getUint32(at2, littleEndian) : view.getInt32(at2, littleEndian);
				const denominator =
					type === 5
						? view.getUint32(at2 + 4, littleEndian)
						: view.getInt32(at2 + 4, littleEndian);
				values.push(denominator === 0 ? 0 : numerator / denominator);
				break;
			}
			default:
				break;
		}
	}

	return { type, values };
}

const ORIENTATIONS: Record<number, string> = {
	1: 'Normal',
	2: 'Mirrored',
	3: 'Rotated 180°',
	4: 'Mirrored, rotated 180°',
	5: 'Mirrored, rotated 90° CCW',
	6: 'Rotated 90° CW',
	7: 'Mirrored, rotated 90° CW',
	8: 'Rotated 90° CCW'
};

function present(label: string, type: number, values: (number | string)[]): string {
	if (values.length === 0) return '—';
	if (typeof values[0] === 'string') return values[0];

	const numbers = values as number[];

	if (label === 'Orientation') return ORIENTATIONS[numbers[0]] ?? String(numbers[0]);
	if (label === 'ExposureTime' && numbers[0] > 0 && numbers[0] < 1) {
		return `1/${Math.round(1 / numbers[0])} s`;
	}
	if (label === 'FNumber' || label === 'ApertureValue') return `f/${numbers[0]}`;
	if (label === 'FocalLength') return `${numbers[0]} mm`;
	if (label === 'FocalLengthIn35mmFilm') return `${numbers[0]} mm`;
	if (label === 'MakerNote') return `(${numbers.length} bytes)`;

	const rounded = numbers.map((value) =>
		Number.isInteger(value) ? String(value) : String(Math.round(value * 10000) / 10000)
	);
	return rounded.join(', ');
}

function readIfd(
	reader: Reader,
	offset: number,
	group: ExifEntry['group'],
	names: Record<number, string>,
	entries: ExifEntry[]
): Record<string, number> {
	const { view, littleEndian, base } = reader;
	const pointers: Record<string, number> = {};
	const at = base + offset;
	if (at + 2 > view.byteLength) return pointers;

	const count = view.getUint16(at, littleEndian);

	for (let index = 0; index < count; index += 1) {
		const entryAt = at + 2 + index * 12;
		if (entryAt + 12 > view.byteLength) break;

		const tag = view.getUint16(entryAt, littleEndian);
		const label = names[tag];
		const { type, values } = readValue(reader, entryAt);

		if (label === 'ExifOffset' || label === 'GpsOffset' || label === 'InteropOffset') {
			pointers[label] = Number(values[0] ?? 0);
			continue;
		}

		if (!label) continue;

		entries.push({
			key: `${group}.${label}`,
			group,
			tag,
			label,
			value: present(label, type, values),
			sensitive: SENSITIVE.has(label)
		});
	}

	return pointers;
}

function degreesFrom(view: DataView, reader: Reader, offset: number, tag: number): number | null {
	const at = reader.base + offset;
	const count = view.getUint16(at, reader.littleEndian);

	for (let index = 0; index < count; index += 1) {
		const entryAt = at + 2 + index * 12;
		if (view.getUint16(entryAt, reader.littleEndian) !== tag) continue;

		const { values } = readValue(reader, entryAt);
		if (values.length < 3) return null;
		const [d, m, s] = values as number[];
		return d + m / 60 + s / 3600;
	}

	return null;
}

function readRef(view: DataView, reader: Reader, offset: number, tag: number): string | null {
	const at = reader.base + offset;
	const count = view.getUint16(at, reader.littleEndian);

	for (let index = 0; index < count; index += 1) {
		const entryAt = at + 2 + index * 12;
		if (view.getUint16(entryAt, reader.littleEndian) !== tag) continue;
		const { values } = readValue(reader, entryAt);
		return typeof values[0] === 'string' ? values[0] : null;
	}

	return null;
}

/** Segments carrying metadata rather than image data. APP0/JFIF is kept — it is structural. */
function isMetadataMarker(marker: number): boolean {
	// APP1–APP15 (EXIF, XMP, IPTC, ICC…) plus COM comments.
	return (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe;
}

interface Segment {
	marker: number;
	start: number;
	end: number;
	dataStart: number;
	length: number;
}

function walkSegments(bytes: Uint8Array): Segment[] {
	const segments: Segment[] = [];
	let at = 2; // skip SOI

	while (at + 3 < bytes.length && bytes[at] === 0xff) {
		const marker = bytes[at + 1];
		if (marker === 0xd8 || marker === 0xd9) break;

		const length = (bytes[at + 2] << 8) | bytes[at + 3];
		segments.push({
			marker,
			start: at,
			end: at + 2 + length,
			dataStart: at + 4,
			length
		});

		// Everything past the start-of-scan is entropy-coded image data.
		if (marker === 0xda) break;
		at += 2 + length;
	}

	return segments;
}

export function isJpeg(bytes: Uint8Array): boolean {
	return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

export function readExif(bytes: Uint8Array): ExifReport {
	const empty: ExifReport = {
		entries: [],
		coordinates: null,
		metadataBytes: 0,
		hasMetadata: false
	};

	if (!isJpeg(bytes)) return empty;

	const segments = walkSegments(bytes);
	const metadataBytes = segments
		.filter((segment) => isMetadataMarker(segment.marker))
		.reduce((total, segment) => total + segment.end - segment.start, 0);

	const exifSegment = segments.find(
		(segment) =>
			segment.marker === 0xe1 &&
			String.fromCharCode(...bytes.slice(segment.dataStart, segment.dataStart + 4)) === 'Exif'
	);

	if (!exifSegment) {
		return { ...empty, metadataBytes, hasMetadata: metadataBytes > 0 };
	}

	// "Exif\0\0" then the TIFF header, which all internal offsets are relative to.
	const base = exifSegment.dataStart + 6;
	const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

	const byteOrder = view.getUint16(base, false);
	if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d) {
		return { ...empty, metadataBytes, hasMetadata: metadataBytes > 0 };
	}

	const reader: Reader = { view, littleEndian: byteOrder === 0x4949, base };
	const firstIfd = view.getUint32(base + 4, reader.littleEndian);

	const entries: ExifEntry[] = [];
	const pointers = readIfd(reader, firstIfd, 'Image', IMAGE_TAGS, entries);

	if (pointers.ExifOffset) {
		const nested = readIfd(reader, pointers.ExifOffset, 'Photo', PHOTO_TAGS, entries);
		Object.assign(pointers, nested);
	}

	let coordinates: ExifReport['coordinates'] = null;

	if (pointers.GpsOffset) {
		readIfd(reader, pointers.GpsOffset, 'GPS', GPS_TAGS, entries);

		const latitude = degreesFrom(view, reader, pointers.GpsOffset, 0x0002);
		const longitude = degreesFrom(view, reader, pointers.GpsOffset, 0x0004);
		const latitudeRef = readRef(view, reader, pointers.GpsOffset, 0x0001);
		const longitudeRef = readRef(view, reader, pointers.GpsOffset, 0x0003);

		if (latitude !== null && longitude !== null) {
			coordinates = {
				latitude: latitudeRef === 'S' ? -latitude : latitude,
				longitude: longitudeRef === 'W' ? -longitude : longitude
			};
		}
	}

	// GPS entries always identify a place, so mark them regardless of tag name.
	for (const entry of entries) {
		if (entry.group === 'GPS') entry.sensitive = true;
	}

	return { entries, coordinates, metadataBytes, hasMetadata: entries.length > 0 || metadataBytes > 0 };
}

/**
 * Returns the same JPEG with every metadata segment removed. Image data is copied
 * byte for byte, so this is lossless — unlike re-encoding through a canvas.
 */
export function stripMetadata(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
	if (!isJpeg(bytes)) return new Uint8Array(bytes);

	const segments = walkSegments(bytes);
	const drop = segments.filter((segment) => isMetadataMarker(segment.marker));

	const keptLength =
		bytes.length - drop.reduce((total, segment) => total + segment.end - segment.start, 0);

	const out = new Uint8Array(keptLength);
	out[0] = 0xff;
	out[1] = 0xd8;

	let write = 2;
	let read = 2;

	for (const segment of drop) {
		out.set(bytes.subarray(read, segment.start), write);
		write += segment.start - read;
		read = segment.end;
	}

	out.set(bytes.subarray(read), write);
	return out;
}
