import type { Translated } from './types';

export const dict: Translated = {
	site: {
		name: 'webtools',
		tagline: 'Werkzeuge, die im Browser laufen',
		description:
			'Eine Sammlung von Werkzeugen für Dateien, Bilder, Audio, Dokumente und Daten. Alles läuft lokal — Ihre Dateien verlassen Ihr Gerät nie.',
		skipToContent: 'Zum Inhalt springen'
	},
	nav: {
		home: 'Start',
		allTools: 'Alle Werkzeuge',
		language: 'Sprache',
		changeLanguage: 'Sprache wechseln',
		theme: 'Design',
		themeLight: 'Hell',
		themeDark: 'Dunkel',
		themeSystem: 'System'
	},
	home: {
		heading: 'werkzeuge',
		intro: 'Wählen Sie eine Kategorie. Alles läuft auf Ihrem Gerät — nichts wird hochgeladen.',
		toolCount: '{count} Werkzeuge'
	},
	privacy: {
		badge: 'Läuft lokal',
		explainer:
			'Dieses Werkzeug verarbeitet Ihre Dateien im Browser. Nichts wird an einen Server gesendet.'
	},
	ui: {
		example: 'Beispiel',
		exampleInput: 'Eingabe',
		exampleOutput: 'Ergebnis',
		howItWorks: 'So funktioniert es',
		chooseFile: 'Datei auswählen',
		chooseFiles: 'Dateien auswählen',
		dropHere: 'Datei hierher ziehen, oder',
		browse: 'durchsuchen',
		download: 'Herunterladen',
		reset: 'Zurücksetzen',
		apply: 'Anwenden',
		cancel: 'Abbrechen',
		undo: 'Rückgängig',
		redo: 'Wiederholen',
		back: 'Zurück',
		loading: 'Wird geladen…',
		working: 'Wird verarbeitet…',
		error: 'Etwas ist schiefgelaufen',
		unsupportedFile: 'Dieser Dateityp wird hier nicht unterstützt.',
		comingSoon: 'Demnächst',
		comingSoonBody:
			'Dieses Werkzeug gibt es noch nicht. Die Beschreibung oben zeigt, was es können wird.'
	},
	categories: {
		images: {
			name: 'Bilder',
			description: 'Bilder zuschneiden, skalieren, filtern und umwandeln.'
		},
		media: {
			name: 'Medien',
			description: 'Audio- und Videodateien umwandeln und bearbeiten.'
		},
		documents: {
			name: 'Dokumente',
			description: 'PDFs und Textdokumente lesen, bearbeiten und umwandeln.'
		},
		data: {
			name: 'Daten',
			description: 'Strukturierte Datenformate umwandeln und prüfen.'
		},
		utilities: {
			name: 'Werkzeuge',
			description: 'Kleine Helfer für alltägliche Aufgaben.'
		}
	},
	tools: {
		'image-editor': {
			name: 'Bildbearbeitung',
			description:
				'Zuschneiden, skalieren, drehen, neigen, weichzeichnen, verpixeln und filtern. Für ein einzelnes Bild oder einen ganzen Stapel.',
			exampleInput: 'Ein Foto mit 4000 × 3000 Pixeln, direkt aus der Kamera',
			exampleOutput: 'Ein Ausschnitt mit 800 × 600, gerade gedreht, mit weichgezeichneter Ecke'
		},
		'file-converter': {
			name: 'Dateikonverter',
			description:
				'Medien zwischen Formaten umwandeln — Bilder, Audio und Video — ohne die Seite zu verlassen.',
			exampleInput: 'aufnahme.mov',
			exampleOutput: 'aufnahme.mp4, gleiche Länge, kleinere Datei'
		},
		'bulk-converter': {
			name: 'Stapelkonverter',
			description:
				'Ganze Ordner auf einmal umwandeln und auf Wunsch jeden Ordner zu einer Datei zusammenführen, benannt nach dem gemeinsamen Namensteil.',
			exampleInput: 'Ein Ordner mit 40 gescannten JPGs in 4 Unterordnern',
			exampleOutput: '4 PDFs, eines je Unterordner, benannt nach dem gemeinsamen Namensteil'
		},
		'audio-editor': {
			name: 'Audiobearbeitung',
			description:
				'Audioclips kürzen, zusammenfügen sowie Tonhöhe oder Geschwindigkeit ändern.',
			exampleInput: 'Eine 3-minütige Aufnahme mit 20 Sekunden Stille am Anfang',
			exampleOutput: 'Ein 2:40-Clip, gekürzt und einen Ton tiefer'
		},
		'pdf-studio': {
			name: 'PDF-Studio',
			description:
				'PDFs lesen, Seiten umsortieren oder löschen, drehen, teilen und zusammenfügen — alles im Browser.',
			exampleInput: 'Ein 12-seitiges PDF, bei dem zwei Seiten auf dem Kopf stehen',
			exampleOutput: 'Dasselbe PDF mit 10 Seiten, korrekt ausgerichtet'
		},
		'document-converter': {
			name: 'Dokumentkonverter',
			description: 'Zwischen HTML, Markdown, PDF und einfachem Text umwandeln.',
			exampleInput: 'notizen.md mit Überschriften, einer Liste und einem Codeblock',
			exampleOutput: 'notizen.pdf mit derselben Struktur'
		},
		'data-converter': {
			name: 'Datenkonverter',
			description: 'Zwischen CSV, JSON, YAML und XML umwandeln, mit Vorschau des Ergebnisses.',
			exampleInput: 'Eine CSV mit den Spalten Name, Rolle, Stadt',
			exampleOutput: 'Ein JSON-Array aus Objekten mit diesen drei Schlüsseln'
		},
		calculator: {
			name: 'Rechner',
			description:
				'Ein Rechner, der Ihre Eingabe zeichnet, damit Sie die Form des Ergebnisses sehen.',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: 'Der berechnete Wert und die gezeichnete Kurve im sichtbaren Bereich'
		},
		'media-fetch': {
			name: 'Medien abrufen',
			description:
				'Medien über eine direkte URL herunterladen. Funktioniert nur, wenn der Server ursprungsübergreifende Anfragen erlaubt — YouTube und ähnliche Seiten sind nicht möglich.',
			exampleInput: 'Ein direkter Link zu einer .mp3 auf einem freizügigen Server',
			exampleOutput: 'Dieselbe Datei, in Ihren Downloads gespeichert'
		},
		'hash-generator': {
			name: 'Hash-Generator',
			description: 'SHA-1-, SHA-256- oder SHA-512-Prüfsummen für Text oder Dateien berechnen.',
			exampleInput: 'archiv.zip',
			exampleOutput: 'Ein SHA-256-Hashwert zum Abgleich mit einem veröffentlichten'
		},
		'base64-converter': {
			name: 'Base64-Konverter',
			description: 'Text oder Dateien in Base64 kodieren und wieder dekodieren.',
			exampleInput: 'Ein 2 KB großes PNG-Symbol',
			exampleOutput: 'Ein Data-URI, den Sie direkt in CSS einfügen können'
		},
		'qr-code': {
			name: 'QR-Code',
			description:
				'Einen QR-Code aus Text, einem Link oder Kontaktdaten erzeugen und als Bild speichern.',
			exampleInput: 'Eine URL und eine gewählte Größe',
			exampleOutput: 'Ein QR-Code als PNG oder SVG in dieser Größe'
		},
		'colour-converter': {
			name: 'Farbkonverter',
			description:
				'Zwischen HEX, RGB, HSL und OKLCH umwandeln und Kontrastwerte gegen die WCAG-Grenzwerte prüfen.',
			exampleInput: '#1e5fa8 auf weißem Hintergrund',
			exampleOutput: 'rgb(30 95 168), ein Kontrast von 6,45:1 — besteht AA'
		},
		'text-diff': {
			name: 'Textvergleich',
			description: 'Zwei Textblöcke vergleichen und die Unterschiede hervorheben.',
			exampleInput: 'Zwei Versionen einer Konfigurationsdatei',
			exampleOutput: 'Ein zeilenweiser Vergleich mit markierten Ergänzungen und Löschungen'
		},
		'exif-viewer': {
			name: 'EXIF-Betrachter',
			description:
				'Die in einem Foto eingebetteten Metadaten ansehen und eine bereinigte Kopie speichern.',
			exampleInput: 'Ein Foto mit GPS-Koordinaten und Kamera-Seriennummer',
			exampleOutput: 'Die lesbaren Metadaten und eine saubere Kopie ohne sie'
		}
	},
	toolUi: {
		input: 'Eingabe',
		output: 'Ergebnis',
		copy: 'Kopieren',
		copied: 'Kopiert',
		clear: 'Leeren',
		swap: 'Tauschen',
		mode: 'Modus',
		from: 'Von',
		to: 'Nach',
		auto: 'Erkennen',
		detected: 'Erkannt: {format}',

		original: 'Original',
		changed: 'Geändert',
		line: 'Zeile',
		addedCount: '{count} hinzugefügt',
		removedCount: '{count} entfernt',
		identical: 'Die beiden Texte sind identisch.',
		approximate: 'Zu groß für einen exakten Vergleich — zeilenweise verglichen.',

		algorithm: 'Algorithmus',
		hashFile: 'Stattdessen eine Datei',

		encode: 'Kodieren',
		decode: 'Dekodieren',
		encodeFile: 'Datei kodieren',
		asDataUri: 'Als Data-URI',
		invalidBase64: 'Das ist kein gültiges Base64.',

		foreground: 'Textfarbe',
		background: 'Hintergrund',
		sampleLarge: 'Beispiel für großen Text',
		sampleNormal: 'Fließtext in der Größe, in der der Großteil einer Seite gesetzt ist.',
		normalTextAa: 'Normaler Text, AA',
		largeTextAa: 'Großer Text, AA',
		normalTextAaa: 'Normaler Text, AAA',
		largeTextAaa: 'Großer Text, AAA',
		passes: 'bestanden',
		fails: 'nicht bestanden',
		invalidColour: 'Diese Farbe ist nicht lesbar. Versuchen Sie HEX, RGB, HSL oder OKLCH.',


		expression: 'Ausdruck',
		whatYouCanType: 'Was Sie eingeben können',
		calculatorHelp:
			'Rechnen mit + - * / % und ^, Klammern sowie den Funktionen sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot und mod. Die Konstanten pi, e und tau stehen bereit. Schreiben Sie irgendwo ein x, dann wird gezeichnet statt gerechnet; 2x und 3sin(x) funktionieren so, wie man sie schreibt.',
		plotAlt: 'Diagramm von {expression}',



		audioDrop: 'Audio hierher ziehen, um zu beginnen',
		audioFormats: 'Jedes Format, das Ihr Browser dekodieren kann — MP3, WAV, FLAC, OGG, M4A. Nichts wird hochgeladen.',
		audioUndecodable: 'Ihr Browser konnte {name} nicht dekodieren.',
		audioTotal: 'gesamt {time}',
		audioStart: 'Anfang',
		audioEnd: 'Ende',
		audioSpeed: 'Geschwindigkeit',
		audioPitch: 'Tonhöhe',
		semitones: '{value} Halbtöne',
		audioFadeIn: 'Einblenden',
		audioFadeOut: 'Ausblenden',
		audioNormalise: 'Pegel normalisieren',
		audioAdd: 'Weiteres Audio hinzufügen',
		audioRender: 'Berechnen',
		audioMoveUp: '{name} nach vorne schieben',
		audioMoveDown: '{name} nach hinten schieben',
		audioWavOnly:
			'Der Export ist unkomprimiertes WAV. MP3 oder AAC zu schreiben bräuchte eine Encoder-Bibliothek und damit einen großen Download.',
		waveformAlt: 'Wellenform des zusammengefügten Audios, der behaltene Bereich hervorgehoben',

		exifDrop: 'JPEG hierher ziehen, um die Metadaten zu lesen',
		exifOnlyJpeg: 'Hier werden nur JPEG-Dateien gelesen. PNG und WebP legen Metadaten anders ab.',
		exifNone: 'Diese Datei enthält keine lesbaren Metadaten.',
		exifSensitiveCount:
			'{count} davon benennen eine Person, einen Ort oder ein bestimmtes Gerät. Sie sind unten markiert.',
		exifSensitive: 'Identifizierend',
		exifCoordinates: 'Aufnahmeort',
		exifTag: 'Feld',
		exifValue: 'Wert',
		exifDownloadClean: 'Bereinigte Kopie herunterladen',
		exifLossless:
			'Die bereinigte Kopie entsteht, indem die Metadaten-Segmente entfernt und die Bilddaten Byte für Byte übernommen werden — das Bild selbst bleibt unverändert.',
		exifWouldSave: 'entfernt {size} von {total}',

		corsExplainer:
			'Hiermit wird ein direkter Link zu einer Datei geholt. Das klappt nur, wenn der Server ursprungsübergreifende Anfragen erlaubt — bei YouTube und den meisten Streaming-Seiten ist das nicht der Fall. Nichts läuft über einen Server: Ihr Browser lädt die Datei selbst.',
		directUrl: 'Direkte Datei-URL',
		fetch: 'Holen',
		badUrl: 'Das ist keine gültige http- oder https-Adresse.',
		fetchStatus: 'Der Server antwortete mit Status {status}.',
		corsBlocked:
			'Der Browser konnte die Datei nicht lesen. Vermutlich lehnt der Server ursprungsübergreifende Anfragen ab — das lässt sich von der Seite aus nicht umgehen.',





		docMarkdown: 'Markdown',
		docHtml: 'HTML',
		docText: 'Reiner Text',
		docOpenFile: 'Datei öffnen',
		docDownload: '{format} herunterladen',
		docToPdf: 'Als PDF sichern',
		docShowPreview: 'Vorschau zeigen',
		docPreview: 'Vorschau',
		docPdfNote:
			'PDF läuft über den Druckdialog Ihres Browsers — wählen Sie dort „Als PDF sichern“. Damit setzt der Browser selbst den Text, also echter markierbarer Text, saubere Seitenumbrüche und Silbentrennung. Rohes HTML in Markdown wird maskiert statt durchgereicht, und die Vorschau zeigt nur eine Positivliste sicherer Elemente.',

		pdfDrop: 'PDFs hierher ziehen, um zu beginnen',
		pdfDropHint: 'Mehrere hinzufügen, um sie zusammenzuführen. Seiten lassen sich vor dem Export umsortieren, drehen, duplizieren oder entfernen.',
		pdfUnreadable: '{name} konnte nicht gelesen werden.',
		pdfPageCount: '{count} Seiten',
		pdfSelected: '{count} ausgewählt',
		pdfAddPdf: 'Weiteres PDF hinzufügen',
		pdfSelectAll: 'Alle auswählen',
		pdfSelectNone: 'Auswahl aufheben',
		pdfActsOnSelected: 'Aktionen gelten für die ausgewählten Seiten.',
		pdfActsOnAll: 'Nichts ausgewählt — Aktionen gelten für alle Seiten.',
		pdfReverse: 'Reihenfolge umkehren',
		pdfDelete: 'Seiten entfernen',
		pdfMoveEarlier: 'Nach vorne',
		pdfMoveLater: 'Nach hinten',
		pdfDuplicate: 'Duplizieren',
		pdfExportAs: 'Exportieren als',
		pdfSplitSingle: 'Ein PDF',
		pdfSplitEach: 'Ein PDF je Seite',
		pdfSplitRanges: 'Nach Bereichen teilen',
		pdfRanges: 'Bereiche',
		pdfRangesHint: 'Die Nummern beziehen sich auf die oben gezeigte Reihenfolge. Beispiel: 1-3, 5, 8-10 ergibt drei Dateien.',
		pdfExport: 'Exportieren',
		pdfNothingToExport: 'Diese Bereiche treffen auf keine Seite zu.',

		convDrop: 'Dateien hierher ziehen, um sie umzuwandeln',
		convFormats: 'Bilder, Audio und Video. Alles wird auf Ihrem eigenen Gerät umgewandelt.',
		convTarget: 'Umwandeln in',
		convAudioBitrate: 'Audio-Bitrate',
		convMaxDimension: 'Längste Kante',
		convOriginalSize: 'Originalgröße',
		convExtractAudio: 'Die Videospur wird verworfen, nur der Ton bleibt.',
		convEngineWeight:
			'Dafür wird die Medien-Engine gebraucht — ein einmaliger Download von rund 31 MB, der danach im Cache bleibt. Einfache Bildumwandlungen kommen ganz ohne sie aus.',
		convEngineDownloading: 'Medien-Engine wird geladen…',
		convEngineStarting: 'Medien-Engine startet…',
		convEngineFailed: 'Die Medien-Engine konnte nicht starten.',
		convNotIsolated:
			'Diese Seite ist nicht ursprungsübergreifend isoliert, daher steht die schnelle Mehrkern-Engine nicht bereit. Audio- und Videoumwandlung funktioniert hier nicht.',
		convAddMore: 'Weitere Dateien hinzufügen',
		convRun: 'In {format} umwandeln',
		convDone: '{count} umgewandelt',

		bulkIntro:
			'Richten Sie dies auf einen Ordner, beschreiben Sie, was geschehen soll, und prüfen Sie die Vorschau, bevor etwas geschrieben wird. Regeln summieren sich: Eine Datei kann mehrere Ergebnisse liefern.',
		bulkPickFolder: 'Ordner wählen',
		bulkPickFolderRead: 'Ordner wählen (nur lesen)',
		bulkNoWriteSupport:
			'Ihr Browser kann nicht in einen Ordner zurückschreiben, daher kommen die Ergebnisse als ZIP mit erhaltener Struktur. Direktes Schreiben braucht Chrome oder Edge.',
		bulkFileCount: '{count} Dateien',
		bulkRules: 'Regeln',
		bulkAddRule: 'Regel hinzufügen',
		bulkRemoveRule: 'Regel entfernen',
		bulkNewRule: 'Neue Regel',
		bulkRuleName: 'Regelname',
		bulkEnabled: 'Aktiv',
		bulkExtensions: 'Endungen',
		bulkFolderGlob: 'Ordnermuster',
		bulkNamePattern: 'Namensmuster (Regex)',
		bulkGroup: 'Gruppieren',
		bulkGroup_per_folder: 'Ein Ergebnis je Ordner',
		bulkGroup_per_file: 'Ein Ergebnis je Datei',
		bulkAction: 'Erzeugen',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: 'Unverändert kopieren',
		bulkSort: 'Reihenfolge',
		bulkSort_natural: 'Natürlich (Seite 2 vor Seite 10)',
		bulkSort_name: 'Name',
		bulkSort_modified: 'Änderungsdatum',
		bulkDestination: 'Ablegen in',
		bulkBase_same: 'Denselben Ordner',
		bulkBase_parent: 'Den übergeordneten Ordner',
		bulkBase_root: 'Den obersten Ordner',
		bulkBase_mirror: 'Neuen Ordner, gleiche Struktur',
		bulkBase_flat: 'Neuen Ordner, alles zusammen',
		bulkNewRoot: 'Name des neuen Ordners',
		bulkTemplate: 'Name',
		bulkTemplateTokens:
			'{common} der gemeinsame Teil der Namen · {folder} · {parent} · {stem} · {n} oder {n:03} · {1} {2} Regex-Gruppen',
		bulkPreview: 'Vorschau',
		bulkWillCreate: '{count} werden erstellt',
		bulkUntouched: '{count} unberührt',
		bulkWillBeCreated: 'wird erstellt',
		bulkFromFiles: 'aus {count}',
		bulkConflicts: '{count} Ergebnisse würden auf demselben Pfad landen.',
		bulkOverwrites: '{count} Ergebnisse würden eine vorhandene Datei überschreiben.',
		bulkBlocked: 'Beheben Sie die Konflikte, bevor Sie in den Ordner schreiben. Das ZIP bleibt gefahrlos.',
		bulkWriteToFolder: 'In den Ordner schreiben',
		bulkDownloadZip: 'Als ZIP herunterladen',
		bulkWritten: '{count} Dateien geschrieben.',
		bulkFailed: '{count} fehlgeschlagen',

		usePattern: 'Ein Muster zu mehreren URLs erweitern',
		urlPattern: 'URL-Muster',
		patternHelp:
			'Nutzen Sie [1-19] für einen Zahlenbereich oder {a,b} für Alternativen. Führende Nullen bleiben erhalten: [001-012] ergibt 001 bis 012. Beliebig kombinierbar.',
		patternNotRegex:
			'Das ist eine Bereichserweiterung, kein regulärer Ausdruck. Eine Regex erkennt Text, erzeugt ihn aber nicht — es gibt daraus nichts aufzuzählen. In einer Regex stünde [1-19] nur für die Zeichen 1 und 9.',
		patternCount: 'Ergibt {count} URLs',
		patternCapped: 'begrenzt auf {max}',
		patternBadRange: 'Ein Bereich muss wie [1-19] aussehen, die kleinere Zahl zuerst.',
		patternBadChoice: 'Alternativen müssen wie {a,b,c} aussehen, keine davon leer.',
		patternUnclosed: 'Eine Klammer wurde geöffnet und nie geschlossen.',
		fetchedCount: '{count} geholt',
		fetchFailedCount: '{count} konnten nicht geholt werden',
		downloadAllZip: 'Alle {count} als ZIP herunterladen',

		fileName: 'Name',
		fileType: 'Typ',
		fileSize: 'Größe',

		content: 'Inhalt',
		errorCorrection: 'Fehlerkorrektur',
		errorCorrectionHint:
			'Höhere Stufen überstehen mehr Beschädigung, fassen aber weniger Text. M passt fast immer.',
		moduleSize: 'Modulgröße',
		downloadPng: 'PNG herunterladen',
		downloadSvg: 'SVG herunterladen',
		qrVersion: 'Version {version}, Stufe {level}',
		qrAlt: 'QR-Code für {content}',
		qrTooLong:
			'Das ist zu viel Text für einen QR-Code der Version 10. Kürzen Sie ihn oder wählen Sie eine niedrigere Fehlerkorrektur.'
	},
	editor: {
		title: 'Bildbearbeitung',
		dropPrompt: 'Bild hierher ziehen, um zu beginnen',
		dropHint: 'PNG, JPEG, WebP, GIF, AVIF oder SVG. Nichts wird hochgeladen.',
		tabTransform: 'Transformieren',
		tabFilters: 'Filter',
		tabEffects: 'Effekte',
		tabExport: 'Exportieren',
		crop: 'Zuschneiden',
		cropHint: 'Ziehen Sie über das Bild, um einen Bereich zu wählen.',
		cropApply: 'Auf Auswahl zuschneiden',
		cropClear: 'Auswahl aufheben',
		resize: 'Größe ändern',
		width: 'Breite',
		height: 'Höhe',
		lockAspect: 'Seitenverhältnis sperren',
		rotate: 'Drehen',
		rotateLeft: 'Nach links drehen',
		rotateRight: 'Nach rechts drehen',
		flipHorizontal: 'Horizontal spiegeln',
		flipVertical: 'Vertikal spiegeln',
		scale: 'Skalieren',
		skew: 'Neigen',
		skewX: 'Horizontale Neigung',
		skewY: 'Vertikale Neigung',
		brightness: 'Helligkeit',
		contrast: 'Kontrast',
		saturation: 'Sättigung',
		hueRotate: 'Farbton',
		grayscale: 'Graustufen',
		sepia: 'Sepia',
		invert: 'Umkehren',
		blur: 'Weichzeichnen',
		pixelate: 'Verpixeln',
		pixelSize: 'Pixelgröße',
		format: 'Format',
		quality: 'Qualität',
		exportAs: 'Als {format} exportieren',
		originalSize: 'Original: {width} × {height}',
		currentSize: 'Jetzt: {width} × {height}',
		estimatedSize: 'Etwa {size}',
		degrees: '{value}°',
		percent: '{value} %',
		pixels: '{value} px',
		resetAll: 'Alle Änderungen zurücksetzen',
		replaceImage: 'Anderes Bild verwenden',

		regions: 'Gezielte Effekte',
		regionsHint:
			'Ziehen Sie einen Rahmen über das Bild und wählen Sie einen Effekt. Er wirkt nur innerhalb dieser Fläche.',
		addBlurRegion: 'Diese Fläche weichzeichnen',
		addPixelRegion: 'Diese Fläche verpixeln',
		addRegion: 'Fläche hinzufügen',
		noRegions: 'Noch keine Flächen.',
		removeRegion: 'Entfernen',
		regionStrength: 'Stärke',
		shape: 'Form',
		shapeRect: 'Rechteck',
		shapeEllipse: 'Ellipse',
		regionBlurName: 'Weichgezeichnete Fläche',
		regionPixelName: 'Verpixelte Fläche',

		batch: 'Bilder',
		addImages: 'Bilder hinzufügen',
		removeImage: 'Entfernen',
		exportAll: 'Alle {count} als ZIP exportieren',
		appliesToAll: 'Ihre Einstellungen gelten für jedes Bild in dieser Liste.',
		exporting: '{done} von {total} werden exportiert…',
		settingsKept: 'Einstellungen vom vorherigen Bild übernommen.'
	}
};
