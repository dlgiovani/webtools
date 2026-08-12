/**
 * The English dictionary is the canonical shape: every other locale is typed
 * against it, so a missing or misspelled key fails `svelte-check`.
 */
export const dict = {
	site: {
		name: 'webtools',
		tagline: 'Tools that run in your browser',
		description:
			'A collection of file, image, audio, document and data tools. Everything runs locally — your files never leave your device.',
		skipToContent: 'Skip to content'
	},
	nav: {
		home: 'Home',
		allTools: 'All tools',
		language: 'Language',
		changeLanguage: 'Change language',
		theme: 'Theme',
		themeLight: 'Light',
		themeDark: 'Dark',
		themeSystem: 'System'
	},
	home: {
		heading: 'tools',
		intro: 'Pick a category. Every tool runs on your device — nothing is uploaded.',
		toolCount: '{count} tools'
	},
	privacy: {
		badge: 'Runs locally',
		explainer:
			'This tool processes your files in your browser. Nothing is uploaded to a server.'
	},
	ui: {
		example: 'Example',
		exampleInput: 'Input',
		exampleOutput: 'Output',
		howItWorks: 'How it works',
		chooseFile: 'Choose a file',
		chooseFiles: 'Choose files',
		dropHere: 'Drop a file here, or',
		browse: 'browse',
		download: 'Download',
		reset: 'Reset',
		apply: 'Apply',
		cancel: 'Cancel',
		undo: 'Undo',
		redo: 'Redo',
		back: 'Back',
		loading: 'Loading…',
		working: 'Working…',
		error: 'Something went wrong',
		unsupportedFile: 'That file type is not supported here.',
		comingSoon: 'Coming soon',
		comingSoonBody: 'This tool is not built yet. The description above is what it will do.'
	},
	categories: {
		images: {
			name: 'Images',
			description: 'Crop, resize, filter and convert pictures.'
		},
		media: {
			name: 'Media',
			description: 'Convert and edit audio and video files.'
		},
		documents: {
			name: 'Documents',
			description: 'Read, edit and convert PDFs and text documents.'
		},
		data: {
			name: 'Data',
			description: 'Convert and inspect structured data formats.'
		},
		utilities: {
			name: 'Utilities',
			description: 'Small tools for everyday jobs.'
		}
	},
	tools: {
		'image-editor': {
			name: 'Image editor',
			description:
				'Crop, resize, rotate, scale, skew, blur, pixelate and apply filters. Works on one image or a whole batch.',
			exampleInput: 'A 4000 × 3000 photo, straight off a camera',
			exampleOutput: 'An 800 × 600 crop, rotated upright, with a blurred background corner'
		},
		'file-converter': {
			name: 'File converter',
			description:
				'Convert media between formats — images, audio and video — without leaving the page.',
			exampleInput: 'recording.mov',
			exampleOutput: 'recording.mp4, same length, smaller file'
		},
		'bulk-converter': {
			name: 'Bulk converter',
			description:
				'Convert whole folders at once, and optionally merge each folder into a single output file named after its common prefix.',
			exampleInput: 'A folder of 40 scanned JPGs, in 4 subfolders',
			exampleOutput: '4 PDFs, one per subfolder, each named after its shared prefix'
		},
		'audio-editor': {
			name: 'Audio editor',
			description: 'Trim, stitch, and shift the pitch or speed of an audio clip.',
			exampleInput: 'A 3-minute recording with 20 seconds of silence at the start',
			exampleOutput: 'A 2:40 clip, trimmed, pitched down a tone'
		},
		'pdf-studio': {
			name: 'PDF studio',
			description:
				'Read a PDF, reorder or delete pages, rotate, split and merge — all in the browser.',
			exampleInput: 'A 12-page PDF with two pages upside down',
			exampleOutput: 'The same PDF, 10 pages, correctly oriented'
		},
		'document-converter': {
			name: 'Document converter',
			description: 'Convert between HTML, Markdown, PDF and plain text.',
			exampleInput: 'notes.md with headings, a list and a code block',
			exampleOutput: 'notes.pdf, laid out with the same structure'
		},
		'data-converter': {
			name: 'Data converter',
			description: 'Convert between CSV, JSON, YAML and XML, with a preview of the result.',
			exampleInput: 'A CSV with columns name, role, city',
			exampleOutput: 'A JSON array of objects with those three keys'
		},
		calculator: {
			name: 'Calculator',
			description: 'A calculator that plots what you type, so you can see the shape of a result.',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: 'The evaluated value, plus a plotted curve across the visible range'
		},
		'media-fetch': {
			name: 'Media fetch',
			description:
				'Download media from a direct URL. Only works where the host permits cross-origin requests — it cannot fetch from YouTube or similar sites.',
			exampleInput: 'A direct link to an .mp3 on a permissive host',
			exampleOutput: 'The same file, saved to your downloads'
		},
		'hash-generator': {
			name: 'Hash generator',
			description: 'Compute SHA-1, SHA-256 or SHA-512 checksums for text or a file.',
			exampleInput: 'archive.zip',
			exampleOutput: 'A SHA-256 digest you can compare against a published one'
		},
		'base64-converter': {
			name: 'Base64 converter',
			description: 'Encode text or a file to Base64, and decode it back again.',
			exampleInput: 'A 2 KB PNG icon',
			exampleOutput: 'A data URI you can paste straight into CSS'
		},
		'qr-code': {
			name: 'QR code',
			description: 'Generate a QR code from text, a link or contact details, and save it as an image.',
			exampleInput: 'A URL and a chosen size',
			exampleOutput: 'A PNG or SVG QR code at that size'
		},
		'colour-converter': {
			name: 'Colour converter',
			description:
				'Convert between HEX, RGB, HSL and OKLCH, and check contrast ratios against WCAG thresholds.',
			exampleInput: '#1e5fa8 on a white background',
			exampleOutput: 'rgb(30 95 168), a 6.45:1 contrast ratio, passing AA'
		},
		'text-diff': {
			name: 'Text diff',
			description: 'Compare two blocks of text and highlight what changed between them.',
			exampleInput: 'Two versions of a config file',
			exampleOutput: 'A line-by-line diff with additions and removals marked'
		},
		'exif-viewer': {
			name: 'EXIF viewer',
			description:
				'Inspect the metadata embedded in a photo, and save a copy with that metadata stripped.',
			exampleInput: 'A photo carrying GPS coordinates and a camera serial number',
			exampleOutput: 'The readable metadata, and a clean copy without it'
		}
	},
	toolUi: {
		input: 'Input',
		output: 'Output',
		copy: 'Copy',
		copied: 'Copied',
		clear: 'Clear',
		swap: 'Swap',
		mode: 'Mode',
		from: 'From',
		to: 'To',
		auto: 'Detect',
		detected: 'Detected {format}',

		original: 'Original',
		changed: 'Changed',
		line: 'Line',
		addedCount: '{count} added',
		removedCount: '{count} removed',
		identical: 'The two texts are identical.',
		approximate: 'Too large to compare exactly — compared line by line.',

		algorithm: 'Algorithm',
		hashFile: 'Hash a file instead',

		encode: 'Encode',
		decode: 'Decode',
		encodeFile: 'Encode a file',
		asDataUri: 'As a data URI',
		invalidBase64: 'That is not valid Base64.',

		foreground: 'Text colour',
		background: 'Background',
		sampleLarge: 'Large text sample',
		sampleNormal: 'Normal body text, at the size most of a page is set in.',
		normalTextAa: 'Normal text, AA',
		largeTextAa: 'Large text, AA',
		normalTextAaa: 'Normal text, AAA',
		largeTextAaa: 'Large text, AAA',
		passes: 'passes',
		fails: 'fails',
		invalidColour: 'That colour cannot be read. Try a HEX, RGB, HSL or OKLCH value.',


		expression: 'Expression',
		whatYouCanType: 'What you can type',
		calculatorHelp:
			'Arithmetic with + - * / % and ^, brackets, and the functions sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot and mod. The constants pi, e and tau are available. Write x anywhere and it is plotted instead of evaluated; 2x and 3sin(x) work as written.',
		plotAlt: 'Plot of {expression}',



		audioDrop: 'Drop audio here to start',
		audioFormats: 'Any format your browser can decode — MP3, WAV, FLAC, OGG, M4A. Nothing is uploaded.',
		audioUndecodable: 'Your browser could not decode {name}.',
		audioTotal: 'total {time}',
		audioStart: 'Start',
		audioEnd: 'End',
		audioSpeed: 'Speed',
		audioPitch: 'Pitch',
		semitones: '{value} semitones',
		audioFadeIn: 'Fade in',
		audioFadeOut: 'Fade out',
		audioNormalise: 'Normalise level',
		audioAdd: 'Add more audio',
		audioRender: 'Render',
		audioMoveUp: 'Move {name} earlier',
		audioMoveDown: 'Move {name} later',
		audioWavOnly:
			'Export is uncompressed WAV. Writing MP3 or AAC needs an encoder library, which would mean a large download.',
		waveformAlt: 'Waveform of the joined audio, with the kept span highlighted',

		exifDrop: 'Drop a JPEG here to read its metadata',
		exifOnlyJpeg: 'This reads JPEG files only. PNG and WebP store metadata differently.',
		exifNone: 'This file carries no readable metadata.',
		exifSensitiveCount:
			'{count} of these identify a person, a place or a specific device. They are marked below.',
		exifSensitive: 'Identifying',
		exifCoordinates: 'Where the photo was taken',
		exifTag: 'Tag',
		exifValue: 'Value',
		exifDownloadClean: 'Download a clean copy',
		exifLossless:
			'The clean copy is made by removing metadata segments and copying the image data byte for byte, so the picture itself is unchanged.',
		exifWouldSave: 'removes {size} of {total}',

		corsExplainer:
			'This fetches a direct link to a file. It only works where the host allows cross-origin requests, which YouTube and most streaming sites do not. Nothing passes through a server — your browser downloads the file itself.',
		directUrl: 'Direct file URL',
		fetch: 'Fetch',
		badUrl: 'That is not a valid http or https address.',
		fetchStatus: 'The server answered with status {status}.',
		corsBlocked:
			'The browser could not read that file. The host most likely refuses cross-origin requests, which no page-side code can work around.',





		docMarkdown: 'Markdown',
		docHtml: 'HTML',
		docText: 'Plain text',
		docOpenFile: 'Open a file',
		docDownload: 'Download {format}',
		docToPdf: 'Save as PDF',
		docShowPreview: 'Show preview',
		docPreview: 'Preview',
		docPdfNote:
			'PDF goes through your browser’s print dialog — choose “Save as PDF” there. That uses the browser’s own typesetter, so the result has real selectable text, proper page breaks and hyphenation. Raw HTML written inside Markdown is escaped rather than passed through, and the preview only renders an allowlist of safe elements.',

		pdfDrop: 'Drop PDFs here to start',
		pdfDropHint: 'Add several to merge them. Pages can be reordered, rotated, duplicated or removed before you export.',
		pdfUnreadable: '{name} could not be read.',
		pdfPageCount: '{count} pages',
		pdfSelected: '{count} selected',
		pdfAddPdf: 'Add another PDF',
		pdfSelectAll: 'Select all',
		pdfSelectNone: 'Clear selection',
		pdfActsOnSelected: 'Actions apply to the selected pages.',
		pdfActsOnAll: 'Nothing is selected, so actions apply to every page.',
		pdfReverse: 'Reverse order',
		pdfDelete: 'Remove pages',
		pdfMoveEarlier: 'Move earlier',
		pdfMoveLater: 'Move later',
		pdfDuplicate: 'Duplicate',
		pdfExportAs: 'Export as',
		pdfSplitSingle: 'One PDF',
		pdfSplitEach: 'One PDF per page',
		pdfSplitRanges: 'Split by ranges',
		pdfRanges: 'Ranges',
		pdfRangesHint: 'Page numbers refer to the order shown above. Example: 1-3, 5, 8-10 gives three files.',
		pdfExport: 'Export',
		pdfNothingToExport: 'Those ranges do not match any pages.',

		convDrop: 'Drop files here to convert them',
		convFormats: 'Images, audio and video. Everything is converted on your own device.',
		convTarget: 'Convert to',
		convAudioBitrate: 'Audio bitrate',
		convMaxDimension: 'Longest edge',
		convOriginalSize: 'Original size',
		convExtractAudio: 'The video track is dropped and only the sound is kept.',
		convEngineWeight:
			'This needs the media engine, a one-off ~31 MB download that stays cached afterwards. Plain image conversions skip it entirely.',
		convEngineDownloading: 'Fetching the media engine…',
		convEngineStarting: 'Starting the media engine…',
		convEngineFailed: 'The media engine could not start.',
		convNotIsolated:
			'This page is not cross-origin isolated, so the fast multi-threaded engine is unavailable. Audio and video conversion will not work here.',
		convAddMore: 'Add more files',
		convRun: 'Convert to {format}',
		convDone: '{count} converted',

		bulkIntro:
			'Point this at a folder, describe what should happen to it, and check the preview before anything is written. Rules stack, so one file can produce several outputs.',
		bulkPickFolder: 'Choose a folder',
		bulkPickFolderRead: 'Choose a folder (read only)',
		bulkNoWriteSupport:
			'Your browser cannot write back into a folder, so results come as a ZIP with the structure preserved. Writing in place needs Chrome or Edge.',
		bulkFileCount: '{count} files',
		bulkRules: 'Rules',
		bulkAddRule: 'Add a rule',
		bulkRemoveRule: 'Remove rule',
		bulkNewRule: 'New rule',
		bulkRuleName: 'Rule name',
		bulkEnabled: 'Enabled',
		bulkExtensions: 'Extensions',
		bulkFolderGlob: 'Folder pattern',
		bulkNamePattern: 'Name pattern (regex)',
		bulkGroup: 'Group',
		bulkGroup_per_folder: 'One output per folder',
		bulkGroup_per_file: 'One output per file',
		bulkAction: 'Produce',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: 'Copy unchanged',
		bulkSort: 'Order',
		bulkSort_natural: 'Natural (page 2 before page 10)',
		bulkSort_name: 'Name',
		bulkSort_modified: 'Date modified',
		bulkDestination: 'Put it in',
		bulkBase_same: 'The same folder',
		bulkBase_parent: 'The parent folder',
		bulkBase_root: 'The top folder',
		bulkBase_mirror: 'A new folder, same structure',
		bulkBase_flat: 'A new folder, all together',
		bulkNewRoot: 'New folder name',
		bulkTemplate: 'Name',
		bulkTemplateTokens:
			'{common} the shared part of the names · {folder} · {parent} · {stem} · {n} or {n:03} · {1} {2} regex groups',
		bulkPreview: 'Preview',
		bulkWillCreate: '{count} to create',
		bulkUntouched: '{count} untouched',
		bulkWillBeCreated: 'will be created',
		bulkFromFiles: 'from {count}',
		bulkConflicts: '{count} outputs would land on the same path as each other.',
		bulkOverwrites: '{count} outputs would overwrite a file that is already there.',
		bulkBlocked: 'Fix the conflicts above before writing into the folder. The ZIP is still safe to take.',
		bulkWriteToFolder: 'Write into the folder',
		bulkDownloadZip: 'Download as ZIP',
		bulkWritten: '{count} files written.',
		bulkFailed: '{count} failed',

		usePattern: 'Expand a pattern into several URLs',
		urlPattern: 'URL pattern',
		patternHelp:
			'Use [1-19] for a numbered range, or {a,b} for alternatives. Leading zeros are kept: [001-012] gives 001 to 012. Combine as many as you like.',
		patternNotRegex:
			'This is range expansion, not a regular expression. A regex matches text but cannot generate it — there is nothing to enumerate from one. In regex, [1-19] would mean only the characters 1 and 9.',
		patternCount: 'Matches {count} URLs',
		patternCapped: 'capped at {max}',
		patternBadRange: 'A range must read like [1-19], with the smaller number first.',
		patternBadChoice: 'Alternatives must read like {a,b,c}, with nothing empty.',
		patternUnclosed: 'A bracket was opened and never closed.',
		fetchedCount: '{count} fetched',
		fetchFailedCount: '{count} could not be fetched',
		downloadAllZip: 'Download all {count} as ZIP',

		fileName: 'Name',
		fileType: 'Type',
		fileSize: 'Size',

		content: 'Content',
		errorCorrection: 'Error correction',
		errorCorrectionHint:
			'Higher levels survive more damage but hold less text. M suits most uses.',
		moduleSize: 'Module size',
		downloadPng: 'Download PNG',
		downloadSvg: 'Download SVG',
		qrVersion: 'Version {version}, level {level}',
		qrAlt: 'QR code for {content}',
		qrTooLong:
			'That is too much text for a version-10 QR code. Shorten it, or pick a lower error-correction level.'
	},
	editor: {
		title: 'Image editor',
		dropPrompt: 'Drop an image here to start',
		dropHint: 'PNG, JPEG, WebP, GIF, AVIF or SVG. Nothing is uploaded.',
		tabTransform: 'Transform',
		tabFilters: 'Filters',
		tabEffects: 'Effects',
		tabExport: 'Export',
		crop: 'Crop',
		cropHint: 'Drag on the image to select an area.',
		cropApply: 'Crop to selection',
		cropClear: 'Clear selection',
		resize: 'Resize',
		width: 'Width',
		height: 'Height',
		lockAspect: 'Lock aspect ratio',
		rotate: 'Rotate',
		rotateLeft: 'Rotate left',
		rotateRight: 'Rotate right',
		flipHorizontal: 'Flip horizontally',
		flipVertical: 'Flip vertically',
		scale: 'Scale',
		skew: 'Skew',
		skewX: 'Horizontal skew',
		skewY: 'Vertical skew',
		brightness: 'Brightness',
		contrast: 'Contrast',
		saturation: 'Saturation',
		hueRotate: 'Hue',
		grayscale: 'Greyscale',
		sepia: 'Sepia',
		invert: 'Invert',
		blur: 'Blur',
		pixelate: 'Pixelate',
		pixelSize: 'Pixel size',
		format: 'Format',
		quality: 'Quality',
		exportAs: 'Export as {format}',
		originalSize: 'Original: {width} × {height}',
		currentSize: 'Now: {width} × {height}',
		estimatedSize: 'About {size}',
		degrees: '{value}°',
		percent: '{value}%',
		pixels: '{value} px',
		resetAll: 'Reset all changes',
		replaceImage: 'Use a different image',

		regions: 'Selective effects',
		regionsHint:
			'Drag a box on the image, then choose an effect. It applies only inside that area.',
		addBlurRegion: 'Blur this area',
		addPixelRegion: 'Pixelate this area',
		addRegion: 'Add an area',
		noRegions: 'No areas yet.',
		removeRegion: 'Remove',
		regionStrength: 'Strength',
		shape: 'Shape',
		shapeRect: 'Rectangle',
		shapeEllipse: 'Ellipse',
		regionBlurName: 'Blurred area',
		regionPixelName: 'Pixelated area',

		batch: 'Images',
		addImages: 'Add images',
		removeImage: 'Remove',
		exportAll: 'Export all {count} as ZIP',
		appliesToAll: 'Your settings apply to every image in this list.',
		exporting: 'Exporting {done} of {total}…',
		settingsKept: 'Settings carried over from the previous image.'
	}
} as const;

export type Dictionary = typeof dict;
