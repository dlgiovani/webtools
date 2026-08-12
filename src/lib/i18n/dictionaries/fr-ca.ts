import type { Translated } from './types';

/**
 * Français canadien. Terminologie de l'OQLF plutôt que les anglicismes courants
 * en France : « téléverser », « courriel », « clavarder », « fichier ».
 */
export const dict: Translated = {
	site: {
		name: 'webtools',
		tagline: 'Des outils qui fonctionnent dans votre navigateur',
		description:
			'Un ensemble d’outils pour les fichiers, les images, l’audio, les documents et les données. Tout se fait localement — vos fichiers ne quittent jamais votre appareil.',
		skipToContent: 'Passer au contenu'
	},
	nav: {
		home: 'Accueil',
		allTools: 'Tous les outils',
		language: 'Langue',
		changeLanguage: 'Changer de langue',
		theme: 'Thème',
		themeLight: 'Clair',
		themeDark: 'Sombre',
		themeSystem: 'Système'
	},
	home: {
		heading: 'outils',
		intro:
			'Choisissez une catégorie. Tout se fait sur votre appareil — rien n’est téléversé.',
		toolCount: '{count} outils'
	},
	privacy: {
		badge: 'Fonctionne localement',
		explainer:
			'Cet outil traite vos fichiers dans votre navigateur. Rien n’est envoyé à un serveur.'
	},
	ui: {
		example: 'Exemple',
		exampleInput: 'Entrée',
		exampleOutput: 'Résultat',
		howItWorks: 'Fonctionnement',
		chooseFile: 'Choisir un fichier',
		chooseFiles: 'Choisir des fichiers',
		dropHere: 'Déposez un fichier ici, ou',
		browse: 'parcourez',
		download: 'Télécharger',
		reset: 'Réinitialiser',
		apply: 'Appliquer',
		cancel: 'Annuler',
		undo: 'Annuler',
		redo: 'Rétablir',
		back: 'Retour',
		loading: 'Chargement…',
		working: 'Traitement…',
		error: 'Un problème est survenu',
		unsupportedFile: 'Ce type de fichier n’est pas pris en charge ici.',
		comingSoon: 'À venir',
		comingSoonBody:
			'Cet outil n’est pas encore construit. La description ci-dessus indique ce qu’il fera.'
	},
	categories: {
		images: {
			name: 'Images',
			description: 'Recadrer, redimensionner, filtrer et convertir des images.'
		},
		media: {
			name: 'Multimédia',
			description: 'Convertir et modifier des fichiers audio et vidéo.'
		},
		documents: {
			name: 'Documents',
			description: 'Lire, modifier et convertir des PDF et des documents texte.'
		},
		data: {
			name: 'Données',
			description: 'Convertir et examiner des formats de données structurées.'
		},
		utilities: {
			name: 'Utilitaires',
			description: 'De petits outils pour les tâches courantes.'
		}
	},
	tools: {
		'image-editor': {
			name: 'Éditeur d’images',
			description:
				'Recadrer, redimensionner, pivoter, mettre à l’échelle, incliner, flouter, pixelliser et appliquer des filtres. Une image à la fois ou un lot complet.',
			exampleInput: 'Une photo de 4000 × 3000, telle que sortie de l’appareil',
			exampleOutput: 'Un recadrage de 800 × 600, redressé, avec un coin flouté'
		},
		'file-converter': {
			name: 'Convertisseur de fichiers',
			description:
				'Convertir des fichiers multimédias — images, audio et vidéo — sans quitter la page.',
			exampleInput: 'enregistrement.mov',
			exampleOutput: 'enregistrement.mp4, même durée, fichier plus léger'
		},
		'bulk-converter': {
			name: 'Convertisseur par lot',
			description:
				'Convertir des dossiers entiers d’un coup et, au choix, fusionner chaque dossier en un seul fichier nommé d’après le préfixe commun.',
			exampleInput: 'Un dossier de 40 JPG numérisés, répartis en 4 sous-dossiers',
			exampleOutput: '4 PDF, un par sous-dossier, chacun nommé d’après son préfixe commun'
		},
		'audio-editor': {
			name: 'Éditeur audio',
			description: 'Rogner, assembler et modifier la hauteur ou la vitesse d’un extrait audio.',
			exampleInput: 'Un enregistrement de 3 minutes avec 20 secondes de silence au début',
			exampleOutput: 'Un extrait de 2 min 40 s, rogné et baissé d’un ton'
		},
		'pdf-studio': {
			name: 'Studio PDF',
			description:
				'Lire un PDF, réordonner ou supprimer des pages, pivoter, diviser et fusionner — le tout dans le navigateur.',
			exampleInput: 'Un PDF de 12 pages dont deux sont à l’envers',
			exampleOutput: 'Le même PDF, 10 pages, correctement orientées'
		},
		'document-converter': {
			name: 'Convertisseur de documents',
			description: 'Convertir entre HTML, Markdown, PDF et texte brut.',
			exampleInput: 'notes.md avec des titres, une liste et un bloc de code',
			exampleOutput: 'notes.pdf, mis en page avec la même structure'
		},
		'data-converter': {
			name: 'Convertisseur de données',
			description: 'Convertir entre CSV, JSON, YAML et XML, avec un aperçu du résultat.',
			exampleInput: 'Un CSV avec les colonnes nom, rôle, ville',
			exampleOutput: 'Un tableau JSON d’objets comportant ces trois clés'
		},
		calculator: {
			name: 'Calculatrice',
			description:
				'Une calculatrice qui trace ce que vous saisissez, pour voir la forme du résultat.',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: 'La valeur calculée, ainsi qu’une courbe tracée sur la plage visible'
		},
		'media-fetch': {
			name: 'Récupération de médias',
			description:
				'Télécharger un média à partir d’une adresse directe. Ne fonctionne que si le serveur autorise les requêtes multiorigines — impossible depuis YouTube ou les sites semblables.',
			exampleInput: 'Un lien direct vers un .mp3 sur un serveur permissif',
			exampleOutput: 'Le même fichier, enregistré dans vos téléchargements'
		},
		'hash-generator': {
			name: 'Générateur d’empreintes',
			description:
				'Calculer des sommes de contrôle SHA-1, SHA-256 ou SHA-512 pour du texte ou un fichier.',
			exampleInput: 'archive.zip',
			exampleOutput: 'Une empreinte SHA-256 à comparer avec celle qui est publiée'
		},
		'base64-converter': {
			name: 'Convertisseur Base64',
			description: 'Encoder du texte ou un fichier en Base64, et le décoder ensuite.',
			exampleInput: 'Une icône PNG de 2 Ko',
			exampleOutput: 'Un URI de données à coller directement dans une feuille CSS'
		},
		'qr-code': {
			name: 'Code QR',
			description:
				'Générer un code QR à partir d’un texte, d’un lien ou de coordonnées, puis l’enregistrer en image.',
			exampleInput: 'Une adresse URL et une taille au choix',
			exampleOutput: 'Un code QR en PNG ou en SVG à cette taille'
		},
		'colour-converter': {
			name: 'Convertisseur de couleurs',
			description:
				'Convertir entre HEX, RGB, HSL et OKLCH, et vérifier les rapports de contraste selon les seuils des WCAG.',
			exampleInput: '#1e5fa8 sur fond blanc',
			exampleOutput: 'rgb(30 95 168), un contraste de 6,45:1, conforme au niveau AA'
		},
		'text-diff': {
			name: 'Comparateur de textes',
			description: 'Comparer deux blocs de texte et mettre en évidence ce qui a changé.',
			exampleInput: 'Deux versions d’un fichier de configuration',
			exampleOutput: 'Une comparaison ligne par ligne, ajouts et retraits signalés'
		},
		'exif-viewer': {
			name: 'Visionneuse EXIF',
			description:
				'Examiner les métadonnées intégrées à une photo et enregistrer une copie sans celles-ci.',
			exampleInput: 'Une photo contenant des coordonnées GPS et le numéro de série de l’appareil',
			exampleOutput: 'Les métadonnées lisibles, et une copie nettoyée sans elles'
		}
	},
	toolUi: {
		input: 'Entrée',
		output: 'Résultat',
		copy: 'Copier',
		copied: 'Copié',
		clear: 'Effacer',
		swap: 'Inverser',
		mode: 'Mode',
		from: 'De',
		to: 'Vers',
		auto: 'Détecter',
		detected: 'Détecté : {format}',

		original: 'Original',
		changed: 'Modifié',
		line: 'Ligne',
		addedCount: '{count} ajoutées',
		removedCount: '{count} retirées',
		identical: 'Les deux textes sont identiques.',
		approximate: 'Trop volumineux pour une comparaison exacte — comparé ligne par ligne.',

		algorithm: 'Algorithme',
		hashFile: 'Utiliser un fichier',

		encode: 'Encoder',
		decode: 'Décoder',
		encodeFile: 'Encoder un fichier',
		asDataUri: 'En URI de données',
		invalidBase64: 'Ce n’est pas du Base64 valide.',

		foreground: 'Couleur du texte',
		background: 'Arrière-plan',
		sampleLarge: 'Exemple de grand texte',
		sampleNormal: 'Texte courant, à la taille où la majeure partie d’une page est composée.',
		normalTextAa: 'Texte normal, AA',
		largeTextAa: 'Grand texte, AA',
		normalTextAaa: 'Texte normal, AAA',
		largeTextAaa: 'Grand texte, AAA',
		passes: 'conforme',
		fails: 'non conforme',
		invalidColour: 'Cette couleur est illisible. Essayez une valeur HEX, RGB, HSL ou OKLCH.',


		expression: 'Expression',
		whatYouCanType: 'Ce que vous pouvez écrire',
		calculatorHelp:
			'Calculs avec + - * / % et ^, parenthèses, et les fonctions sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot et mod. Les constantes pi, e et tau sont offertes. Écrivez un x quelque part et la courbe est tracée au lieu d’être calculée; 2x et 3sin(x) fonctionnent tels quels.',
		plotAlt: 'Courbe de {expression}',



		audioDrop: 'Déposez de l’audio ici pour commencer',
		audioFormats: 'Tout format que votre navigateur sait décoder — MP3, WAV, FLAC, OGG, M4A. Rien n’est téléversé.',
		audioUndecodable: 'Votre navigateur n’a pas pu décoder {name}.',
		audioTotal: 'total {time}',
		audioStart: 'Début',
		audioEnd: 'Fin',
		audioSpeed: 'Vitesse',
		audioPitch: 'Hauteur',
		semitones: '{value} demi-tons',
		audioFadeIn: 'Fondu d’ouverture',
		audioFadeOut: 'Fondu de fermeture',
		audioNormalise: 'Normaliser le niveau',
		audioAdd: 'Ajouter de l’audio',
		audioRender: 'Rendre',
		audioMoveUp: 'Déplacer {name} vers le haut',
		audioMoveDown: 'Déplacer {name} vers le bas',
		audioWavOnly:
			'L’exportation se fait en WAV non compressé. Écrire du MP3 ou de l’AAC exigerait une bibliothèque d’encodage, donc un téléchargement lourd.',
		waveformAlt: 'Forme d’onde de l’audio assemblé, la portion conservée mise en évidence',

		exifDrop: 'Déposez un JPEG ici pour lire ses métadonnées',
		exifOnlyJpeg: 'Seuls les fichiers JPEG sont lus ici. Le PNG et le WebP rangent les métadonnées autrement.',
		exifNone: 'Ce fichier ne contient aucune métadonnée lisible.',
		exifSensitiveCount:
			'{count} d’entre elles désignent une personne, un lieu ou un appareil précis. Elles sont signalées ci-dessous.',
		exifSensitive: 'Renseignement identifiant',
		exifCoordinates: 'Lieu de la prise de vue',
		exifTag: 'Étiquette',
		exifValue: 'Valeur',
		exifDownloadClean: 'Télécharger une copie nettoyée',
		exifLossless:
			'La copie nettoyée est produite en retirant les segments de métadonnées et en recopiant les données d’image octet par octet : l’image elle-même reste intacte.',
		exifWouldSave: 'retire {size} sur {total}',

		corsExplainer:
			'Ceci récupère un lien direct vers un fichier. Cela ne fonctionne que si le serveur autorise les requêtes multiorigines, ce que YouTube et la plupart des sites de diffusion refusent. Rien ne transite par un serveur : c’est votre navigateur qui télécharge le fichier.',
		directUrl: 'Adresse directe du fichier',
		fetch: 'Récupérer',
		badUrl: 'Ce n’est pas une adresse http ou https valide.',
		fetchStatus: 'Le serveur a répondu avec l’état {status}.',
		corsBlocked:
			'Le navigateur n’a pas pu lire ce fichier. Le serveur refuse probablement les requêtes multiorigines, ce qu’aucun code côté page ne peut contourner.',





		docMarkdown: 'Markdown',
		docHtml: 'HTML',
		docText: 'Texte brut',
		docOpenFile: 'Ouvrir un fichier',
		docDownload: 'Télécharger en {format}',
		docToPdf: 'Enregistrer en PDF',
		docShowPreview: 'Afficher l’aperçu',
		docPreview: 'Aperçu',
		docPdfNote:
			'Le PDF passe par la boîte d’impression de votre navigateur — choisissez-y « Enregistrer en PDF ». C’est le compositeur du navigateur qui travaille, d’où du vrai texte sélectionnable, des sauts de page corrects et la césure. Le HTML brut écrit dans du Markdown est échappé plutôt que transmis tel quel, et l’aperçu ne rend qu’une liste blanche d’éléments sûrs.',

		pdfDrop: 'Déposez des PDF ici pour commencer',
		pdfDropHint: 'Ajoutez-en plusieurs pour les fusionner. Les pages peuvent être réordonnées, pivotées, dupliquées ou retirées avant l’exportation.',
		pdfUnreadable: '{name} n’a pas pu être lu.',
		pdfPageCount: '{count} pages',
		pdfSelected: '{count} sélectionnées',
		pdfAddPdf: 'Ajouter un autre PDF',
		pdfSelectAll: 'Tout sélectionner',
		pdfSelectNone: 'Effacer la sélection',
		pdfActsOnSelected: 'Les actions s’appliquent aux pages sélectionnées.',
		pdfActsOnAll: 'Rien n’est sélectionné, donc les actions s’appliquent à toutes les pages.',
		pdfReverse: 'Inverser l’ordre',
		pdfDelete: 'Retirer les pages',
		pdfMoveEarlier: 'Déplacer vers l’avant',
		pdfMoveLater: 'Déplacer vers l’arrière',
		pdfDuplicate: 'Dupliquer',
		pdfExportAs: 'Exporter en',
		pdfSplitSingle: 'Un seul PDF',
		pdfSplitEach: 'Un PDF par page',
		pdfSplitRanges: 'Diviser par plages',
		pdfRanges: 'Plages',
		pdfRangesHint: 'Les numéros renvoient à l’ordre affiché ci-dessus. Exemple : 1-3, 5, 8-10 donne trois fichiers.',
		pdfExport: 'Exporter',
		pdfNothingToExport: 'Ces plages ne correspondent à aucune page.',

		convDrop: 'Déposez ici les fichiers à convertir',
		convFormats: 'Images, audio et vidéo. Tout est converti sur votre propre appareil.',
		convTarget: 'Convertir en',
		convAudioBitrate: 'Débit audio',
		convMaxDimension: 'Plus grand côté',
		convOriginalSize: 'Taille d’origine',
		convExtractAudio: 'La piste vidéo est écartée; seul le son est conservé.',
		convEngineWeight:
			'Ceci demande le moteur multimédia, un téléchargement unique d’environ 31 Mo qui reste ensuite en cache. Les simples conversions d’images s’en passent complètement.',
		convEngineDownloading: 'Récupération du moteur multimédia…',
		convEngineStarting: 'Démarrage du moteur multimédia…',
		convEngineFailed: 'Le moteur multimédia n’a pas pu démarrer.',
		convNotIsolated:
			'Cette page n’est pas isolée entre origines, donc le moteur rapide multifil n’est pas offert. La conversion audio et vidéo ne fonctionnera pas ici.',
		convAddMore: 'Ajouter des fichiers',
		convRun: 'Convertir en {format}',
		convDone: '{count} convertis',

		bulkIntro:
			'Pointez ceci vers un dossier, décrivez ce qui doit lui arriver, et vérifiez l’aperçu avant que quoi que ce soit ne soit écrit. Les règles s’additionnent : un fichier peut donner plusieurs résultats.',
		bulkPickFolder: 'Choisir un dossier',
		bulkPickFolderRead: 'Choisir un dossier (lecture seule)',
		bulkNoWriteSupport:
			'Votre navigateur ne peut pas réécrire dans un dossier; les résultats arrivent donc en ZIP, structure conservée. L’écriture sur place demande Chrome ou Edge.',
		bulkFileCount: '{count} fichiers',
		bulkRules: 'Règles',
		bulkAddRule: 'Ajouter une règle',
		bulkRemoveRule: 'Retirer la règle',
		bulkNewRule: 'Nouvelle règle',
		bulkRuleName: 'Nom de la règle',
		bulkEnabled: 'Active',
		bulkExtensions: 'Extensions',
		bulkFolderGlob: 'Motif de dossier',
		bulkNamePattern: 'Motif de nom (regex)',
		bulkGroup: 'Regrouper',
		bulkGroup_per_folder: 'Un résultat par dossier',
		bulkGroup_per_file: 'Un résultat par fichier',
		bulkAction: 'Produire',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: 'Copier tel quel',
		bulkSort: 'Ordre',
		bulkSort_natural: 'Naturel (page 2 avant page 10)',
		bulkSort_name: 'Nom',
		bulkSort_modified: 'Date de modification',
		bulkDestination: 'Déposer dans',
		bulkBase_same: 'Le même dossier',
		bulkBase_parent: 'Le dossier parent',
		bulkBase_root: 'Le dossier racine',
		bulkBase_mirror: 'Un nouveau dossier, même structure',
		bulkBase_flat: 'Un nouveau dossier, tout ensemble',
		bulkNewRoot: 'Nom du nouveau dossier',
		bulkTemplate: 'Nom',
		bulkTemplateTokens:
			'{common} la partie commune des noms · {folder} · {parent} · {stem} · {n} ou {n:03} · {1} {2} groupes de la regex',
		bulkPreview: 'Aperçu',
		bulkWillCreate: '{count} à créer',
		bulkUntouched: '{count} intacts',
		bulkWillBeCreated: 'sera créé',
		bulkFromFiles: 'à partir de {count}',
		bulkConflicts: '{count} résultats aboutiraient au même chemin.',
		bulkOverwrites: '{count} résultats écraseraient un fichier déjà présent.',
		bulkBlocked: 'Corrigez les conflits ci-dessus avant d’écrire dans le dossier. Le ZIP reste sans risque.',
		bulkWriteToFolder: 'Écrire dans le dossier',
		bulkDownloadZip: 'Télécharger en ZIP',
		bulkWritten: '{count} fichiers écrits.',
		bulkFailed: '{count} en échec',

		usePattern: 'Développer un motif en plusieurs adresses',
		urlPattern: 'Motif d’adresse',
		patternHelp:
			'Utilisez [1-19] pour une plage numérotée, ou {a,b} pour des variantes. Les zéros de tête sont conservés : [001-012] donne 001 à 012. Vous pouvez en combiner autant que vous voulez.',
		patternNotRegex:
			'Il s’agit d’un développement de plage, non d’une expression régulière. Une regex reconnaît du texte mais ne le produit pas — il n’y a rien à énumérer à partir d’elle. En regex, [1-19] ne désignerait que les caractères 1 et 9.',
		patternCount: 'Correspond à {count} adresses',
		patternCapped: 'limité à {max}',
		patternBadRange: 'Une plage s’écrit comme [1-19], le plus petit nombre en premier.',
		patternBadChoice: 'Les variantes s’écrivent comme {a,b,c}, sans élément vide.',
		patternUnclosed: 'Un crochet a été ouvert sans jamais être fermé.',
		fetchedCount: '{count} récupérés',
		fetchFailedCount: '{count} n’ont pas pu être récupérés',
		downloadAllZip: 'Télécharger les {count} en ZIP',

		fileName: 'Nom',
		fileType: 'Type',
		fileSize: 'Taille',

		content: 'Contenu',
		errorCorrection: 'Correction d’erreurs',
		errorCorrectionHint:
			'Les niveaux élevés résistent mieux aux dommages mais contiennent moins de texte. M convient presque toujours.',
		moduleSize: 'Taille des modules',
		downloadPng: 'Télécharger en PNG',
		downloadSvg: 'Télécharger en SVG',
		qrVersion: 'Version {version}, niveau {level}',
		qrAlt: 'Code QR pour {content}',
		qrTooLong:
			'Le texte dépasse la capacité d’un code QR de version 10. Raccourcissez-le ou choisissez un niveau de correction plus bas.'
	},
	editor: {
		title: 'Éditeur d’images',
		dropPrompt: 'Déposez une image ici pour commencer',
		dropHint: 'PNG, JPEG, WebP, GIF, AVIF ou SVG. Rien n’est téléversé.',
		tabTransform: 'Transformer',
		tabFilters: 'Filtres',
		tabEffects: 'Effets',
		tabExport: 'Exporter',
		crop: 'Recadrer',
		cropHint: 'Faites glisser sur l’image pour sélectionner une zone.',
		cropApply: 'Recadrer à la sélection',
		cropClear: 'Effacer la sélection',
		resize: 'Redimensionner',
		width: 'Largeur',
		height: 'Hauteur',
		lockAspect: 'Verrouiller les proportions',
		rotate: 'Pivoter',
		rotateLeft: 'Pivoter vers la gauche',
		rotateRight: 'Pivoter vers la droite',
		flipHorizontal: 'Retourner horizontalement',
		flipVertical: 'Retourner verticalement',
		scale: 'Mettre à l’échelle',
		skew: 'Incliner',
		skewX: 'Inclinaison horizontale',
		skewY: 'Inclinaison verticale',
		brightness: 'Luminosité',
		contrast: 'Contraste',
		saturation: 'Saturation',
		hueRotate: 'Teinte',
		grayscale: 'Niveaux de gris',
		sepia: 'Sépia',
		invert: 'Inverser',
		blur: 'Flou',
		pixelate: 'Pixellisation',
		pixelSize: 'Taille des pixels',
		format: 'Format',
		quality: 'Qualité',
		exportAs: 'Exporter en {format}',
		originalSize: 'Original : {width} × {height}',
		currentSize: 'Maintenant : {width} × {height}',
		estimatedSize: 'Environ {size}',
		degrees: '{value}°',
		percent: '{value} %',
		pixels: '{value} px',
		resetAll: 'Réinitialiser toutes les modifications',
		replaceImage: 'Utiliser une autre image',

		regions: 'Effets ciblés',
		regionsHint:
			'Tracez un cadre sur l’image, puis choisissez un effet. Il ne s’applique qu’à l’intérieur de cette zone.',
		addBlurRegion: 'Flouter cette zone',
		addPixelRegion: 'Pixelliser cette zone',
		addRegion: 'Ajouter une zone',
		noRegions: 'Aucune zone pour l’instant.',
		removeRegion: 'Retirer',
		regionStrength: 'Intensité',
		shape: 'Forme',
		shapeRect: 'Rectangle',
		shapeEllipse: 'Ellipse',
		regionBlurName: 'Zone floutée',
		regionPixelName: 'Zone pixellisée',

		batch: 'Images',
		addImages: 'Ajouter des images',
		removeImage: 'Retirer',
		exportAll: 'Exporter les {count} en ZIP',
		appliesToAll: 'Vos réglages s’appliquent à toutes les images de cette liste.',
		exporting: 'Exportation de {done} sur {total}…',
		settingsKept: 'Réglages repris de l’image précédente.'
	}
};
