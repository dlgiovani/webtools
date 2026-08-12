import type { Translated } from './types';

/** Português europeu: «ficheiro», «ecrã», «utilizador», «transferir». */
export const dict: Translated = {
	site: {
		name: 'webtools',
		tagline: 'Ferramentas que correm no seu navegador',
		description:
			'Um conjunto de ferramentas para ficheiros, imagens, áudio, documentos e dados. Tudo corre localmente — os seus ficheiros nunca saem do seu dispositivo.',
		skipToContent: 'Saltar para o conteúdo'
	},
	nav: {
		home: 'Início',
		allTools: 'Todas as ferramentas',
		language: 'Idioma',
		changeLanguage: 'Mudar de idioma',
		theme: 'Tema',
		themeLight: 'Claro',
		themeDark: 'Escuro',
		themeSystem: 'Sistema'
	},
	home: {
		heading: 'ferramentas',
		intro: 'Escolha uma categoria. Tudo corre no seu dispositivo — nada é enviado.',
		toolCount: '{count} ferramentas'
	},
	privacy: {
		badge: 'Corre localmente',
		explainer:
			'Esta ferramenta processa os seus ficheiros no navegador. Nada é enviado para um servidor.'
	},
	ui: {
		example: 'Exemplo',
		exampleInput: 'Entrada',
		exampleOutput: 'Resultado',
		howItWorks: 'Como funciona',
		chooseFile: 'Escolher um ficheiro',
		chooseFiles: 'Escolher ficheiros',
		dropHere: 'Largue um ficheiro aqui, ou',
		browse: 'procure',
		download: 'Transferir',
		reset: 'Repor',
		apply: 'Aplicar',
		cancel: 'Cancelar',
		undo: 'Anular',
		redo: 'Refazer',
		back: 'Voltar',
		loading: 'A carregar…',
		working: 'A processar…',
		error: 'Algo correu mal',
		unsupportedFile: 'Este tipo de ficheiro não é suportado aqui.',
		comingSoon: 'Brevemente',
		comingSoonBody:
			'Esta ferramenta ainda não foi criada. A descrição acima indica o que irá fazer.'
	},
	categories: {
		images: {
			name: 'Imagens',
			description: 'Recorte, redimensione, filtre e converta imagens.'
		},
		media: {
			name: 'Multimédia',
			description: 'Converta e edite ficheiros de áudio e vídeo.'
		},
		documents: {
			name: 'Documentos',
			description: 'Leia, edite e converta PDFs e documentos de texto.'
		},
		data: {
			name: 'Dados',
			description: 'Converta e inspecione formatos de dados estruturados.'
		},
		utilities: {
			name: 'Utilitários',
			description: 'Pequenas ferramentas para tarefas do dia a dia.'
		}
	},
	tools: {
		'image-editor': {
			name: 'Editor de imagem',
			description:
				'Recorte, redimensione, rode, dimensione, incline, desfoque, pixelize e aplique filtros. Funciona com uma imagem ou com um lote inteiro.',
			exampleInput: 'Uma fotografia de 4000 × 3000, tal como saiu da câmara',
			exampleOutput: 'Um recorte de 800 × 600, endireitado, com um canto desfocado'
		},
		'file-converter': {
			name: 'Conversor de ficheiros',
			description:
				'Converta multimédia entre formatos — imagens, áudio e vídeo — sem sair da página.',
			exampleInput: 'gravacao.mov',
			exampleOutput: 'gravacao.mp4, com a mesma duração e menor tamanho'
		},
		'bulk-converter': {
			name: 'Conversor em lote',
			description:
				'Converta pastas inteiras de uma só vez e, se quiser, junte cada pasta num único ficheiro com o nome do prefixo comum.',
			exampleInput: 'Uma pasta com 40 digitalizações JPG, em 4 subpastas',
			exampleOutput: '4 PDFs, um por subpasta, cada um com o nome do prefixo partilhado'
		},
		'audio-editor': {
			name: 'Editor de áudio',
			description: 'Corte, junte e altere o tom ou a velocidade de um clipe de áudio.',
			exampleInput: 'Uma gravação de 3 minutos com 20 segundos de silêncio no início',
			exampleOutput: 'Um clipe de 2:40, cortado e com o tom descido um tom'
		},
		'pdf-studio': {
			name: 'Estúdio PDF',
			description:
				'Leia um PDF, reordene ou elimine páginas, rode, divida e junte — tudo no navegador.',
			exampleInput: 'Um PDF de 12 páginas com duas delas ao contrário',
			exampleOutput: 'O mesmo PDF, com 10 páginas, corretamente orientadas'
		},
		'document-converter': {
			name: 'Conversor de documentos',
			description: 'Converta entre HTML, Markdown, PDF e texto simples.',
			exampleInput: 'notas.md com títulos, uma lista e um bloco de código',
			exampleOutput: 'notas.pdf, com a mesma estrutura'
		},
		'data-converter': {
			name: 'Conversor de dados',
			description:
				'Converta entre CSV, JSON, YAML e XML, com uma pré-visualização do resultado.',
			exampleInput: 'Um CSV com as colunas nome, cargo, cidade',
			exampleOutput: 'Uma lista JSON de objetos com essas três chaves'
		},
		calculator: {
			name: 'Calculadora',
			description:
				'Uma calculadora que representa graficamente o que escreve, para ver a forma do resultado.',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: 'O valor calculado e a curva traçada no intervalo visível'
		},
		'media-fetch': {
			name: 'Obter multimédia',
			description:
				'Transfira multimédia a partir de um URL direto. Só funciona quando o servidor permite pedidos de outra origem — não consegue obter do YouTube nem de sites semelhantes.',
			exampleInput: 'Uma ligação direta a um .mp3 num servidor permissivo',
			exampleOutput: 'O mesmo ficheiro, guardado nas suas transferências'
		},
		'hash-generator': {
			name: 'Gerador de hash',
			description: 'Calcule somas SHA-1, SHA-256 ou SHA-512 de texto ou de um ficheiro.',
			exampleInput: 'arquivo.zip',
			exampleOutput: 'Um resumo SHA-256 que pode comparar com o publicado'
		},
		'base64-converter': {
			name: 'Conversor Base64',
			description: 'Codifique texto ou um ficheiro em Base64 e volte a descodificá-lo.',
			exampleInput: 'Um ícone PNG de 2 KB',
			exampleOutput: 'Um data URI que pode colar diretamente no CSS'
		},
		'qr-code': {
			name: 'Código QR',
			description:
				'Gere um código QR a partir de texto, de uma ligação ou de contactos, e guarde-o como imagem.',
			exampleInput: 'Um URL e um tamanho à escolha',
			exampleOutput: 'Um código QR em PNG ou SVG nesse tamanho'
		},
		'colour-converter': {
			name: 'Conversor de cores',
			description:
				'Converta entre HEX, RGB, HSL e OKLCH, e verifique o contraste face aos limiares WCAG.',
			exampleInput: '#1e5fa8 sobre fundo branco',
			exampleOutput: 'rgb(30 95 168), um contraste de 6,45:1, que cumpre o nível AA'
		},
		'text-diff': {
			name: 'Comparador de texto',
			description: 'Compare dois blocos de texto e realce o que mudou entre eles.',
			exampleInput: 'Duas versões de um ficheiro de configuração',
			exampleOutput: 'Uma comparação linha a linha com adições e remoções assinaladas'
		},
		'exif-viewer': {
			name: 'Visualizador EXIF',
			description:
				'Consulte os metadados incorporados numa fotografia e guarde uma cópia sem eles.',
			exampleInput: 'Uma fotografia com coordenadas GPS e o número de série da câmara',
			exampleOutput: 'Os metadados legíveis e uma cópia limpa, sem eles'
		}
	},
	toolUi: {
		input: 'Entrada',
		output: 'Resultado',
		copy: 'Copiar',
		copied: 'Copiado',
		clear: 'Limpar',
		swap: 'Trocar',
		mode: 'Modo',
		from: 'De',
		to: 'Para',
		auto: 'Detetar',
		detected: 'Detetado: {format}',

		original: 'Original',
		changed: 'Alterado',
		line: 'Linha',
		addedCount: '{count} adicionadas',
		removedCount: '{count} removidas',
		identical: 'Os dois textos são idênticos.',
		approximate: 'Demasiado extenso para uma comparação exata — comparado linha a linha.',

		algorithm: 'Algoritmo',
		hashFile: 'Usar um ficheiro',

		encode: 'Codificar',
		decode: 'Descodificar',
		encodeFile: 'Codificar um ficheiro',
		asDataUri: 'Como data URI',
		invalidBase64: 'Isto não é Base64 válido.',

		foreground: 'Cor do texto',
		background: 'Fundo',
		sampleLarge: 'Exemplo de texto grande',
		sampleNormal: 'Texto corrente, no tamanho em que a maior parte de uma página é composta.',
		normalTextAa: 'Texto normal, AA',
		largeTextAa: 'Texto grande, AA',
		normalTextAaa: 'Texto normal, AAA',
		largeTextAaa: 'Texto grande, AAA',
		passes: 'cumpre',
		fails: 'não cumpre',
		invalidColour: 'Não foi possível ler esta cor. Experimente um valor HEX, RGB, HSL ou OKLCH.',


		expression: 'Expressão',
		whatYouCanType: 'O que pode escrever',
		calculatorHelp:
			'Aritmética com + - * / % e ^, parênteses, e as funções sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot e mod. Estão disponíveis as constantes pi, e e tau. Escreva x em qualquer sítio e o resultado passa a ser representado graficamente; 2x e 3sin(x) funcionam tal como se escrevem.',
		plotAlt: 'Gráfico de {expression}',



		audioDrop: 'Largue áudio aqui para começar',
		audioFormats: 'Qualquer formato que o seu navegador consiga descodificar — MP3, WAV, FLAC, OGG, M4A. Nada é enviado.',
		audioUndecodable: 'O seu navegador não conseguiu descodificar {name}.',
		audioTotal: 'total {time}',
		audioStart: 'Início',
		audioEnd: 'Fim',
		audioSpeed: 'Velocidade',
		audioPitch: 'Tom',
		semitones: '{value} semitons',
		audioFadeIn: 'Aparecimento gradual',
		audioFadeOut: 'Desvanecimento',
		audioNormalise: 'Normalizar o nível',
		audioAdd: 'Adicionar mais áudio',
		audioRender: 'Processar',
		audioMoveUp: 'Mover {name} para cima',
		audioMoveDown: 'Mover {name} para baixo',
		audioWavOnly:
			'A exportação é em WAV sem compressão. Gravar MP3 ou AAC exigiria uma biblioteca de codificação, ou seja, uma transferência pesada.',
		waveformAlt: 'Forma de onda do áudio unido, com o troço mantido em destaque',

		exifDrop: 'Largue aqui um JPEG para ler os metadados',
		exifOnlyJpeg: 'Isto lê apenas ficheiros JPEG. PNG e WebP guardam os metadados de outra forma.',
		exifNone: 'Este ficheiro não tem metadados legíveis.',
		exifSensitiveCount:
			'{count} destes identificam uma pessoa, um local ou um aparelho específico. Estão assinalados abaixo.',
		exifSensitive: 'Identificador',
		exifCoordinates: 'Onde a fotografia foi tirada',
		exifTag: 'Etiqueta',
		exifValue: 'Valor',
		exifDownloadClean: 'Transferir uma cópia limpa',
		exifLossless:
			'A cópia limpa é feita removendo os segmentos de metadados e copiando os dados da imagem byte a byte, por isso a imagem em si não é alterada.',
		exifWouldSave: 'remove {size} de {total}',

		corsExplainer:
			'Isto obtém uma ligação direta a um ficheiro. Só funciona quando o servidor permite pedidos de outra origem, o que o YouTube e a maioria dos sites de streaming não permitem. Nada passa por um servidor nosso — é o seu navegador que transfere o ficheiro.',
		directUrl: 'URL direto do ficheiro',
		fetch: 'Obter',
		badUrl: 'Este não é um endereço http ou https válido.',
		fetchStatus: 'O servidor respondeu com o estado {status}.',
		corsBlocked:
			'O navegador não conseguiu ler esse ficheiro. É provável que o servidor recuse pedidos de outra origem, o que nenhum código do lado da página consegue contornar.',





		docMarkdown: 'Markdown',
		docHtml: 'HTML',
		docText: 'Texto simples',
		docOpenFile: 'Abrir um ficheiro',
		docDownload: 'Transferir {format}',
		docToPdf: 'Guardar como PDF',
		docShowPreview: 'Mostrar pré-visualização',
		docPreview: 'Pré-visualização',
		docPdfNote:
			'O PDF passa pela caixa de impressão do seu navegador — escolha aí «Guardar como PDF». Usa o compositor do próprio navegador, por isso o resultado tem texto real selecionável, quebras de página corretas e hifenização. O HTML escrito dentro do Markdown é escapado em vez de passar tal e qual, e a pré-visualização só desenha uma lista de elementos seguros.',

		pdfDrop: 'Largue PDFs aqui para começar',
		pdfDropHint: 'Junte vários para os fundir. Pode reordenar, rodar, duplicar ou remover páginas antes de exportar.',
		pdfUnreadable: 'Não foi possível ler {name}.',
		pdfPageCount: '{count} páginas',
		pdfSelected: '{count} selecionadas',
		pdfAddPdf: 'Adicionar outro PDF',
		pdfSelectAll: 'Selecionar tudo',
		pdfSelectNone: 'Limpar seleção',
		pdfActsOnSelected: 'As ações aplicam-se às páginas selecionadas.',
		pdfActsOnAll: 'Nada está selecionado, por isso as ações aplicam-se a todas as páginas.',
		pdfReverse: 'Inverter a ordem',
		pdfDelete: 'Remover páginas',
		pdfMoveEarlier: 'Mover para trás',
		pdfMoveLater: 'Mover para a frente',
		pdfDuplicate: 'Duplicar',
		pdfExportAs: 'Exportar como',
		pdfSplitSingle: 'Um PDF',
		pdfSplitEach: 'Um PDF por página',
		pdfSplitRanges: 'Dividir por intervalos',
		pdfRanges: 'Intervalos',
		pdfRangesHint: 'Os números referem-se à ordem mostrada acima. Exemplo: 1-3, 5, 8-10 dá três ficheiros.',
		pdfExport: 'Exportar',
		pdfNothingToExport: 'Esses intervalos não correspondem a nenhuma página.',

		convDrop: 'Largue aqui os ficheiros para converter',
		convFormats: 'Imagens, áudio e vídeo. Tudo é convertido no seu próprio dispositivo.',
		convTarget: 'Converter para',
		convAudioBitrate: 'Débito do áudio',
		convMaxDimension: 'Lado maior',
		convOriginalSize: 'Tamanho original',
		convExtractAudio: 'A faixa de vídeo é descartada e fica apenas o som.',
		convEngineWeight:
			'Isto precisa do motor de multimédia, uma transferência única de cerca de 31 MB que fica em cache. As conversões simples de imagem dispensam-no por completo.',
		convEngineDownloading: 'A obter o motor de multimédia…',
		convEngineStarting: 'A iniciar o motor de multimédia…',
		convEngineFailed: 'Não foi possível iniciar o motor de multimédia.',
		convNotIsolated:
			'Esta página não está isolada entre origens, por isso o motor rápido com múltiplos fios não está disponível. A conversão de áudio e vídeo não funcionará aqui.',
		convAddMore: 'Adicionar mais ficheiros',
		convRun: 'Converter para {format}',
		convDone: '{count} convertidos',

		bulkIntro:
			'Aponte isto a uma pasta, descreva o que lhe deve acontecer, e confirme a pré-visualização antes de escrever seja o que for. As regras acumulam-se, por isso um ficheiro pode gerar vários resultados.',
		bulkPickFolder: 'Escolher uma pasta',
		bulkPickFolderRead: 'Escolher uma pasta (apenas leitura)',
		bulkNoWriteSupport:
			'O seu navegador não consegue escrever de volta numa pasta, por isso os resultados vêm em ZIP com a estrutura preservada. Escrever no lugar exige o Chrome ou o Edge.',
		bulkFileCount: '{count} ficheiros',
		bulkRules: 'Regras',
		bulkAddRule: 'Adicionar regra',
		bulkRemoveRule: 'Remover regra',
		bulkNewRule: 'Nova regra',
		bulkRuleName: 'Nome da regra',
		bulkEnabled: 'Ativa',
		bulkExtensions: 'Extensões',
		bulkFolderGlob: 'Padrão de pasta',
		bulkNamePattern: 'Padrão do nome (regex)',
		bulkGroup: 'Agrupar',
		bulkGroup_per_folder: 'Um resultado por pasta',
		bulkGroup_per_file: 'Um resultado por ficheiro',
		bulkAction: 'Produzir',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: 'Copiar sem alterar',
		bulkSort: 'Ordem',
		bulkSort_natural: 'Natural (pág. 2 antes da pág. 10)',
		bulkSort_name: 'Nome',
		bulkSort_modified: 'Data de modificação',
		bulkDestination: 'Colocar em',
		bulkBase_same: 'A mesma pasta',
		bulkBase_parent: 'A pasta-mãe',
		bulkBase_root: 'A pasta de topo',
		bulkBase_mirror: 'Uma pasta nova, mesma estrutura',
		bulkBase_flat: 'Uma pasta nova, tudo junto',
		bulkNewRoot: 'Nome da pasta nova',
		bulkTemplate: 'Nome',
		bulkTemplateTokens:
			'{common} a parte comum dos nomes · {folder} · {parent} · {stem} · {n} ou {n:03} · {1} {2} grupos da regex',
		bulkPreview: 'Pré-visualização',
		bulkWillCreate: '{count} a criar',
		bulkUntouched: '{count} intocados',
		bulkWillBeCreated: 'será criado',
		bulkFromFiles: 'de {count}',
		bulkConflicts: '{count} resultados iriam parar ao mesmo caminho uns dos outros.',
		bulkOverwrites: '{count} resultados iriam sobrescrever um ficheiro que já lá está.',
		bulkBlocked: 'Resolva os conflitos acima antes de escrever na pasta. O ZIP continua seguro.',
		bulkWriteToFolder: 'Escrever na pasta',
		bulkDownloadZip: 'Transferir em ZIP',
		bulkWritten: '{count} ficheiros escritos.',
		bulkFailed: '{count} falharam',

		usePattern: 'Expandir um padrão em vários URLs',
		urlPattern: 'Padrão de URL',
		patternHelp:
			'Use [1-19] para um intervalo numerado, ou {a,b} para alternativas. Os zeros à esquerda são mantidos: [001-012] dá de 001 a 012. Pode combinar quantos quiser.',
		patternNotRegex:
			'Isto é expansão por intervalo, não uma expressão regular. Uma regex reconhece texto mas não o gera — não há nada para enumerar a partir dela. Em regex, [1-19] significaria apenas os caracteres 1 e 9.',
		patternCount: 'Corresponde a {count} URLs',
		patternCapped: 'limitado a {max}',
		patternBadRange: 'Um intervalo tem de ser como [1-19], com o número menor primeiro.',
		patternBadChoice: 'As alternativas têm de ser como {a,b,c}, sem nenhuma vazia.',
		patternUnclosed: 'Abriu-se um parêntese que nunca foi fechado.',
		fetchedCount: '{count} obtidos',
		fetchFailedCount: 'Não foi possível obter {count}',
		downloadAllZip: 'Transferir os {count} em ZIP',

		fileName: 'Nome',
		fileType: 'Tipo',
		fileSize: 'Tamanho',

		content: 'Conteúdo',
		errorCorrection: 'Correção de erros',
		errorCorrectionHint:
			'Níveis mais altos resistem a mais danos mas guardam menos texto. M serve para quase tudo.',
		moduleSize: 'Tamanho do módulo',
		downloadPng: 'Transferir PNG',
		downloadSvg: 'Transferir SVG',
		qrVersion: 'Versão {version}, nível {level}',
		qrAlt: 'Código QR de {content}',
		qrTooLong:
			'Texto demasiado longo para um código QR de versão 10. Encurte-o ou escolha um nível de correção mais baixo.'
	},
	editor: {
		title: 'Editor de imagem',
		dropPrompt: 'Largue uma imagem aqui para começar',
		dropHint: 'PNG, JPEG, WebP, GIF, AVIF ou SVG. Nada é enviado.',
		tabTransform: 'Transformar',
		tabFilters: 'Filtros',
		tabEffects: 'Efeitos',
		tabExport: 'Exportar',
		crop: 'Recortar',
		cropHint: 'Arraste sobre a imagem para selecionar uma área.',
		cropApply: 'Recortar à seleção',
		cropClear: 'Limpar seleção',
		resize: 'Redimensionar',
		width: 'Largura',
		height: 'Altura',
		lockAspect: 'Bloquear proporção',
		rotate: 'Rodar',
		rotateLeft: 'Rodar para a esquerda',
		rotateRight: 'Rodar para a direita',
		flipHorizontal: 'Inverter na horizontal',
		flipVertical: 'Inverter na vertical',
		scale: 'Dimensionar',
		skew: 'Inclinar',
		skewX: 'Inclinação horizontal',
		skewY: 'Inclinação vertical',
		brightness: 'Brilho',
		contrast: 'Contraste',
		saturation: 'Saturação',
		hueRotate: 'Matiz',
		grayscale: 'Tons de cinzento',
		sepia: 'Sépia',
		invert: 'Inverter',
		blur: 'Desfocar',
		pixelate: 'Pixelizar',
		pixelSize: 'Tamanho do pixel',
		format: 'Formato',
		quality: 'Qualidade',
		exportAs: 'Exportar como {format}',
		originalSize: 'Original: {width} × {height}',
		currentSize: 'Agora: {width} × {height}',
		estimatedSize: 'Cerca de {size}',
		degrees: '{value}°',
		percent: '{value}%',
		pixels: '{value} px',
		resetAll: 'Repor todas as alterações',
		replaceImage: 'Usar outra imagem',

		regions: 'Efeitos seletivos',
		regionsHint:
			'Arraste uma caixa sobre a imagem e escolha um efeito. Aplica-se apenas dentro dessa área.',
		addBlurRegion: 'Desfocar esta área',
		addPixelRegion: 'Pixelizar esta área',
		addRegion: 'Adicionar uma área',
		noRegions: 'Ainda não há áreas.',
		removeRegion: 'Remover',
		regionStrength: 'Intensidade',
		shape: 'Forma',
		shapeRect: 'Retângulo',
		shapeEllipse: 'Elipse',
		regionBlurName: 'Área desfocada',
		regionPixelName: 'Área pixelizada',

		batch: 'Imagens',
		addImages: 'Adicionar imagens',
		removeImage: 'Remover',
		exportAll: 'Exportar as {count} em ZIP',
		appliesToAll: 'As suas definições aplicam-se a todas as imagens desta lista.',
		exporting: 'A exportar {done} de {total}…',
		settingsKept: 'Definições mantidas da imagem anterior.'
	}
};
