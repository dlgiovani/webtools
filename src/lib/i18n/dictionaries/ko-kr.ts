import type { Translated } from './types';

export const dict: Translated = {
	site: {
		name: 'webtools',
		tagline: '브라우저에서 실행되는 도구 모음',
		description:
			'파일, 이미지, 오디오, 문서, 데이터를 다루는 도구 모음입니다. 모든 처리가 브라우저 안에서 이루어지며 파일이 기기 밖으로 나가지 않습니다.',
		skipToContent: '본문으로 건너뛰기'
	},
	nav: {
		home: '홈',
		allTools: '전체 도구',
		language: '언어',
		changeLanguage: '언어 변경',
		theme: '테마',
		themeLight: '밝게',
		themeDark: '어둡게',
		themeSystem: '시스템'
	},
	home: {
		heading: '도구',
		intro: '분류를 선택하세요. 모든 처리는 기기 안에서 이루어지며 업로드되지 않습니다.',
		toolCount: '도구 {count}개'
	},
	privacy: {
		badge: '기기에서 처리',
		explainer: '이 도구는 브라우저에서 파일을 처리합니다. 서버로 전송되는 것은 없습니다.'
	},
	ui: {
		example: '예시',
		exampleInput: '입력',
		exampleOutput: '출력',
		howItWorks: '사용 방법',
		chooseFile: '파일 선택',
		chooseFiles: '파일 선택',
		dropHere: '여기에 파일을 놓거나',
		browse: '찾아보기',
		download: '내려받기',
		reset: '초기화',
		apply: '적용',
		cancel: '취소',
		undo: '실행 취소',
		redo: '다시 실행',
		back: '뒤로',
		loading: '불러오는 중…',
		working: '처리 중…',
		error: '문제가 발생했습니다',
		unsupportedFile: '지원하지 않는 파일 형식입니다.',
		comingSoon: '준비 중',
		comingSoonBody: '아직 만들어지지 않은 도구입니다. 위 설명은 완성 후의 기능입니다.'
	},
	categories: {
		images: {
			name: '이미지',
			description: '사진 자르기, 크기 조정, 필터, 변환.'
		},
		media: {
			name: '미디어',
			description: '오디오와 비디오 파일 변환 및 편집.'
		},
		documents: {
			name: '문서',
			description: 'PDF와 텍스트 문서 보기, 편집, 변환.'
		},
		data: {
			name: '데이터',
			description: '구조화된 데이터 형식 변환 및 확인.'
		},
		utilities: {
			name: '유틸리티',
			description: '일상 작업에 쓰는 작은 도구들.'
		}
	},
	tools: {
		'image-editor': {
			name: '이미지 편집기',
			description:
				'자르기, 크기 조정, 회전, 확대·축소, 기울이기, 흐리게, 모자이크, 필터를 적용합니다. 한 장도, 여러 장도 처리할 수 있습니다.',
			exampleInput: '카메라에서 바로 가져온 4000 × 3000 사진',
			exampleOutput: '800 × 600으로 자르고 수평을 맞춘 뒤 모서리를 흐리게 한 이미지'
		},
		'file-converter': {
			name: '파일 변환기',
			description: '이미지, 오디오, 비디오를 페이지를 벗어나지 않고 다른 형식으로 변환합니다.',
			exampleInput: 'recording.mov',
			exampleOutput: 'recording.mp4 — 길이는 같고 용량은 작아진 파일'
		},
		'bulk-converter': {
			name: '일괄 변환기',
			description:
				'폴더 전체를 한 번에 변환합니다. 각 폴더를 하나의 파일로 합치고 공통된 이름을 붙일 수도 있습니다.',
			exampleInput: '4개의 하위 폴더에 나뉜 스캔 JPG 40장',
			exampleOutput: '하위 폴더마다 하나씩, 공통 이름을 붙인 PDF 4개'
		},
		'audio-editor': {
			name: '오디오 편집기',
			description: '오디오를 자르고 이어 붙이며 음높이나 속도를 바꿉니다.',
			exampleInput: '앞부분에 20초의 무음이 있는 3분짜리 녹음',
			exampleOutput: '2분 40초로 다듬고 음을 한 음 낮춘 파일'
		},
		'pdf-studio': {
			name: 'PDF 스튜디오',
			description:
				'PDF를 읽고 페이지를 재배열하거나 삭제하고, 회전·분할·병합까지 모두 브라우저에서 처리합니다.',
			exampleInput: '두 쪽이 거꾸로 된 12쪽짜리 PDF',
			exampleOutput: '방향을 바로잡은 10쪽짜리 PDF'
		},
		'document-converter': {
			name: '문서 변환기',
			description: 'HTML, 마크다운, PDF, 일반 텍스트 사이를 변환합니다.',
			exampleInput: '제목과 목록, 코드 블록이 있는 notes.md',
			exampleOutput: '같은 구조로 배치된 notes.pdf'
		},
		'data-converter': {
			name: '데이터 변환기',
			description: 'CSV, JSON, YAML, XML 사이를 변환하고 결과를 미리 봅니다.',
			exampleInput: 'name, role, city 열이 있는 CSV',
			exampleOutput: '그 세 개의 키를 가진 객체들의 JSON 배열'
		},
		calculator: {
			name: '계산기',
			description: '입력한 식을 그래프로 그려 결과의 모양을 함께 보여주는 계산기입니다.',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: '계산된 값과 보이는 구간에 그려진 곡선'
		},
		'media-fetch': {
			name: '미디어 가져오기',
			description:
				'직접 링크로 미디어를 내려받습니다. 서버가 교차 출처 요청을 허용할 때만 동작하며, 유튜브 같은 사이트에서는 가져올 수 없습니다.',
			exampleInput: '허용된 서버에 있는 .mp3 직접 링크',
			exampleOutput: '같은 파일이 내려받기 폴더에 저장됩니다'
		},
		'hash-generator': {
			name: '해시 생성기',
			description: '텍스트나 파일의 SHA-1, SHA-256, SHA-512 체크섬을 계산합니다.',
			exampleInput: 'archive.zip',
			exampleOutput: '공개된 값과 대조할 수 있는 SHA-256 다이제스트'
		},
		'base64-converter': {
			name: 'Base64 변환기',
			description: '텍스트나 파일을 Base64로 인코딩하고 다시 디코딩합니다.',
			exampleInput: '2 KB짜리 PNG 아이콘',
			exampleOutput: 'CSS에 바로 붙여 넣을 수 있는 데이터 URI'
		},
		'qr-code': {
			name: 'QR 코드',
			description: '텍스트, 링크, 연락처로 QR 코드를 만들고 이미지로 저장합니다.',
			exampleInput: 'URL과 원하는 크기',
			exampleOutput: '그 크기의 PNG 또는 SVG QR 코드'
		},
		'colour-converter': {
			name: '색상 변환기',
			description:
				'HEX, RGB, HSL, OKLCH 사이를 변환하고 WCAG 기준에 따른 명도 대비를 확인합니다.',
			exampleInput: '흰 배경 위의 #1e5fa8',
			exampleOutput: 'rgb(30 95 168), 대비 6.45:1로 AA 기준 통과'
		},
		'text-diff': {
			name: '텍스트 비교',
			description: '두 텍스트를 비교해 달라진 부분을 표시합니다.',
			exampleInput: '설정 파일의 두 가지 버전',
			exampleOutput: '추가와 삭제를 표시한 줄 단위 비교 결과'
		},
		'exif-viewer': {
			name: 'EXIF 뷰어',
			description: '사진에 담긴 메타데이터를 확인하고, 이를 제거한 사본을 저장합니다.',
			exampleInput: 'GPS 좌표와 카메라 일련번호가 담긴 사진',
			exampleOutput: '읽을 수 있는 메타데이터와, 그것을 지운 사본'
		}
	},
	toolUi: {
		input: '입력',
		output: '출력',
		copy: '복사',
		copied: '복사됨',
		clear: '지우기',
		swap: '서로 바꾸기',
		mode: '모드',
		from: '변환 전',
		to: '변환 후',
		auto: '자동 감지',
		detected: '{format}(으)로 감지됨',

		original: '원본',
		changed: '변경본',
		line: '줄',
		addedCount: '{count}줄 추가',
		removedCount: '{count}줄 삭제',
		identical: '두 텍스트가 같습니다.',
		approximate: '너무 커서 정확히 비교할 수 없어 줄 단위로 비교했습니다.',

		algorithm: '알고리즘',
		hashFile: '파일 사용',

		encode: '인코딩',
		decode: '디코딩',
		encodeFile: '파일 인코딩',
		asDataUri: '데이터 URI로',
		invalidBase64: '올바른 Base64가 아닙니다.',

		foreground: '글자색',
		background: '배경색',
		sampleLarge: '큰 글자 견본',
		sampleNormal: '페이지 대부분이 사용하는 크기의 본문 텍스트입니다.',
		normalTextAa: '보통 글자, AA',
		largeTextAa: '큰 글자, AA',
		normalTextAaa: '보통 글자, AAA',
		largeTextAaa: '큰 글자, AAA',
		passes: '통과',
		fails: '미달',
		invalidColour: '이 색을 읽을 수 없습니다. HEX, RGB, HSL, OKLCH 중 하나로 입력하세요.',


		expression: '수식',
		whatYouCanType: '입력할 수 있는 것',
		calculatorHelp:
			'+ - * / % 와 ^ 연산, 괄호, 그리고 sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot, mod 함수를 쓸 수 있습니다. 상수 pi, e, tau도 있습니다. 식에 x를 쓰면 계산 대신 그래프를 그립니다. 2x나 3sin(x)처럼 쓴 그대로 동작합니다.',
		plotAlt: '{expression}의 그래프',



		audioDrop: '오디오를 여기에 놓아 시작하세요',
		audioFormats: '브라우저가 디코딩할 수 있는 형식이면 무엇이든 — MP3, WAV, FLAC, OGG, M4A. 업로드되지 않습니다.',
		audioUndecodable: '브라우저가 {name}을(를) 디코딩하지 못했습니다.',
		audioTotal: '전체 {time}',
		audioStart: '시작',
		audioEnd: '끝',
		audioSpeed: '속도',
		audioPitch: '음높이',
		semitones: '{value} 반음',
		audioFadeIn: '페이드 인',
		audioFadeOut: '페이드 아웃',
		audioNormalise: '음량 고르게',
		audioAdd: '오디오 더 넣기',
		audioRender: '만들기',
		audioMoveUp: '{name} 앞으로',
		audioMoveDown: '{name} 뒤로',
		audioWavOnly:
			'내보내기는 무압축 WAV입니다. MP3나 AAC로 쓰려면 인코더 라이브러리가 필요해 내려받는 용량이 커집니다.',
		waveformAlt: '이어 붙인 오디오의 파형, 남길 구간을 강조 표시',

		exifDrop: 'JPEG를 여기에 놓아 메타데이터를 확인하세요',
		exifOnlyJpeg: '여기서는 JPEG만 읽습니다. PNG와 WebP는 메타데이터를 다르게 저장합니다.',
		exifNone: '이 파일에는 읽을 수 있는 메타데이터가 없습니다.',
		exifSensitiveCount:
			'이 가운데 {count}개는 사람, 장소 또는 특정 기기를 가리킵니다. 아래에 표시했습니다.',
		exifSensitive: '식별 정보',
		exifCoordinates: '사진을 찍은 위치',
		exifTag: '태그',
		exifValue: '값',
		exifDownloadClean: '메타데이터를 지운 사본 내려받기',
		exifLossless:
			'사본은 메타데이터 구역만 제거하고 이미지 데이터는 바이트 그대로 복사해 만들므로 화질은 그대로입니다.',
		exifWouldSave: '{total} 중 {size} 제거',

		corsExplainer:
			'파일의 직접 링크를 가져옵니다. 서버가 교차 출처 요청을 허용할 때만 동작하며, 유튜브와 대부분의 스트리밍 사이트는 허용하지 않습니다. 서버를 거치지 않고 브라우저가 직접 내려받습니다.',
		directUrl: '파일 직접 URL',
		fetch: '가져오기',
		badUrl: '올바른 http 또는 https 주소가 아닙니다.',
		fetchStatus: '서버가 상태 {status}(으)로 응답했습니다.',
		corsBlocked:
			'브라우저가 그 파일을 읽지 못했습니다. 서버가 교차 출처 요청을 거부했을 가능성이 높으며, 페이지 쪽 코드로는 우회할 수 없습니다.',





		docMarkdown: '마크다운',
		docHtml: 'HTML',
		docText: '일반 텍스트',
		docOpenFile: '파일 열기',
		docDownload: '{format} 내려받기',
		docToPdf: 'PDF로 저장',
		docShowPreview: '미리보기 표시',
		docPreview: '미리보기',
		docPdfNote:
			'PDF는 브라우저의 인쇄 대화상자를 거칩니다. 거기서 “PDF로 저장”을 고르세요. 브라우저 자체 조판을 쓰므로 선택 가능한 진짜 텍스트와 올바른 쪽 나눔, 하이픈 처리가 됩니다. 마크다운 안의 원시 HTML은 그대로 통과시키지 않고 이스케이프하며, 미리보기는 안전한 요소 허용 목록만 그립니다.',

		pdfDrop: 'PDF를 여기에 놓아 시작하세요',
		pdfDropHint: '여러 개를 넣으면 합칠 수 있습니다. 내보내기 전에 페이지를 재배열·회전·복제·삭제할 수 있습니다.',
		pdfUnreadable: '{name}을(를) 읽지 못했습니다.',
		pdfPageCount: '{count}쪽',
		pdfSelected: '{count}개 선택됨',
		pdfAddPdf: 'PDF 더 넣기',
		pdfSelectAll: '전체 선택',
		pdfSelectNone: '선택 해제',
		pdfActsOnSelected: '작업은 선택한 페이지에 적용됩니다.',
		pdfActsOnAll: '선택된 것이 없어 모든 페이지에 적용됩니다.',
		pdfReverse: '순서 뒤집기',
		pdfDelete: '페이지 삭제',
		pdfMoveEarlier: '앞으로',
		pdfMoveLater: '뒤로',
		pdfDuplicate: '복제',
		pdfExportAs: '내보내기 방식',
		pdfSplitSingle: 'PDF 하나',
		pdfSplitEach: '쪽마다 하나씩',
		pdfSplitRanges: '범위로 나누기',
		pdfRanges: '범위',
		pdfRangesHint: '번호는 위에 보이는 순서를 가리킵니다. 예: 1-3, 5, 8-10 이면 파일 세 개.',
		pdfExport: '내보내기',
		pdfNothingToExport: '그 범위에 해당하는 페이지가 없습니다.',

		convDrop: '변환할 파일을 여기에 놓으세요',
		convFormats: '이미지, 오디오, 비디오. 모두 사용자의 기기에서 변환됩니다.',
		convTarget: '변환 대상',
		convAudioBitrate: '오디오 비트레이트',
		convMaxDimension: '긴 쪽 길이',
		convOriginalSize: '원본 크기',
		convExtractAudio: '영상 트랙은 버리고 소리만 남깁니다.',
		convEngineWeight:
			'이 작업에는 미디어 엔진이 필요합니다. 약 31 MB를 한 번만 내려받고 이후에는 캐시에 남습니다. 단순한 이미지 변환에는 쓰이지 않습니다.',
		convEngineDownloading: '미디어 엔진을 가져오는 중…',
		convEngineStarting: '미디어 엔진을 시작하는 중…',
		convEngineFailed: '미디어 엔진을 시작하지 못했습니다.',
		convNotIsolated:
			'이 페이지는 교차 출처 격리 상태가 아니어서 멀티스레드 고속 엔진을 쓸 수 없습니다. 여기서는 오디오와 비디오 변환이 되지 않습니다.',
		convAddMore: '파일 더 넣기',
		convRun: '{format}(으)로 변환',
		convDone: '{count}개 변환됨',

		bulkIntro:
			'폴더를 지정하고 무엇을 할지 정한 뒤, 쓰기 전에 미리보기로 확인하세요. 규칙은 겹쳐 적용되므로 파일 하나에서 여러 결과를 만들 수 있습니다.',
		bulkPickFolder: '폴더 선택',
		bulkPickFolderRead: '폴더 선택(읽기 전용)',
		bulkNoWriteSupport:
			'이 브라우저는 폴더에 다시 쓸 수 없어 결과를 구조가 유지된 ZIP으로 드립니다. 제자리 쓰기는 크롬이나 엣지가 필요합니다.',
		bulkFileCount: '파일 {count}개',
		bulkRules: '규칙',
		bulkAddRule: '규칙 추가',
		bulkRemoveRule: '규칙 삭제',
		bulkNewRule: '새 규칙',
		bulkRuleName: '규칙 이름',
		bulkEnabled: '사용',
		bulkExtensions: '확장자',
		bulkFolderGlob: '폴더 패턴',
		bulkNamePattern: '이름 패턴(정규식)',
		bulkGroup: '묶기',
		bulkGroup_per_folder: '폴더마다 하나',
		bulkGroup_per_file: '파일마다 하나',
		bulkAction: '만들 것',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: '그대로 복사',
		bulkSort: '순서',
		bulkSort_natural: '자연 순서(10쪽보다 2쪽이 먼저)',
		bulkSort_name: '이름',
		bulkSort_modified: '수정 날짜',
		bulkDestination: '넣을 곳',
		bulkBase_same: '같은 폴더',
		bulkBase_parent: '상위 폴더',
		bulkBase_root: '최상위 폴더',
		bulkBase_mirror: '새 폴더, 같은 구조',
		bulkBase_flat: '새 폴더, 모두 한곳에',
		bulkNewRoot: '새 폴더 이름',
		bulkTemplate: '이름',
		bulkTemplateTokens:
			'{common} 이름의 공통 부분 · {folder} · {parent} · {stem} · {n} 또는 {n:03} · {1} {2} 정규식 그룹',
		bulkPreview: '미리보기',
		bulkWillCreate: '{count}개 생성 예정',
		bulkUntouched: '{count}개는 그대로',
		bulkWillBeCreated: '생성됩니다',
		bulkFromFiles: '{count}개에서',
		bulkConflicts: '결과 {count}개가 서로 같은 경로에 놓입니다.',
		bulkOverwrites: '결과 {count}개가 이미 있는 파일을 덮어씁니다.',
		bulkBlocked: '폴더에 쓰기 전에 위 충돌을 해결하세요. ZIP은 그대로 받아도 안전합니다.',
		bulkWriteToFolder: '폴더에 쓰기',
		bulkDownloadZip: 'ZIP으로 내려받기',
		bulkWritten: '파일 {count}개를 썼습니다.',
		bulkFailed: '{count}개 실패',

		usePattern: '패턴을 여러 URL로 펼치기',
		urlPattern: 'URL 패턴',
		patternHelp:
			'번호 범위는 [1-19], 선택지는 {a,b}로 씁니다. 앞의 0은 유지되어 [001-012]는 001부터 012가 됩니다. 얼마든지 조합할 수 있습니다.',
		patternNotRegex:
			'이것은 범위 펼치기이지 정규식이 아닙니다. 정규식은 문자열을 대조할 뿐 만들어내지 않으므로 열거할 대상이 없습니다. 정규식에서 [1-19]는 문자 1과 9만 뜻합니다.',
		patternCount: 'URL {count}개에 해당',
		patternCapped: '{max}개로 제한',
		patternBadRange: '범위는 [1-19]처럼 작은 수를 앞에 써야 합니다.',
		patternBadChoice: '선택지는 {a,b,c}처럼 쓰고 빈 항목이 없어야 합니다.',
		patternUnclosed: '괄호가 열린 채 닫히지 않았습니다.',
		fetchedCount: '{count}개 가져옴',
		fetchFailedCount: '{count}개는 가져오지 못했습니다',
		downloadAllZip: '{count}개 모두 ZIP으로 내려받기',

		fileName: '이름',
		fileType: '종류',
		fileSize: '크기',

		content: '내용',
		errorCorrection: '오류 정정',
		errorCorrectionHint:
			'수준이 높을수록 손상에 강하지만 담을 수 있는 글자는 줄어듭니다. 보통은 M이면 충분합니다.',
		moduleSize: '모듈 크기',
		downloadPng: 'PNG 내려받기',
		downloadSvg: 'SVG 내려받기',
		qrVersion: '버전 {version}, 수준 {level}',
		qrAlt: '{content}의 QR 코드',
		qrTooLong:
			'버전 10 QR 코드에 담기에는 글자가 너무 많습니다. 줄이거나 오류 정정 수준을 낮추세요.'
	},
	editor: {
		title: '이미지 편집기',
		dropPrompt: '이미지를 여기에 놓아 시작하세요',
		dropHint: 'PNG, JPEG, WebP, GIF, AVIF, SVG를 지원합니다. 업로드되지 않습니다.',
		tabTransform: '변형',
		tabFilters: '필터',
		tabEffects: '효과',
		tabExport: '내보내기',
		crop: '자르기',
		cropHint: '이미지 위를 끌어 영역을 선택하세요.',
		cropApply: '선택 영역으로 자르기',
		cropClear: '선택 해제',
		resize: '크기 조정',
		width: '너비',
		height: '높이',
		lockAspect: '비율 고정',
		rotate: '회전',
		rotateLeft: '왼쪽으로 회전',
		rotateRight: '오른쪽으로 회전',
		flipHorizontal: '좌우 뒤집기',
		flipVertical: '상하 뒤집기',
		scale: '확대·축소',
		skew: '기울이기',
		skewX: '가로 기울기',
		skewY: '세로 기울기',
		brightness: '밝기',
		contrast: '대비',
		saturation: '채도',
		hueRotate: '색조',
		grayscale: '흑백',
		sepia: '세피아',
		invert: '반전',
		blur: '흐리게',
		pixelate: '모자이크',
		pixelSize: '모자이크 크기',
		format: '형식',
		quality: '품질',
		exportAs: '{format}(으)로 내보내기',
		originalSize: '원본: {width} × {height}',
		currentSize: '현재: {width} × {height}',
		estimatedSize: '약 {size}',
		degrees: '{value}°',
		percent: '{value}%',
		pixels: '{value} px',
		resetAll: '모든 변경 되돌리기',
		replaceImage: '다른 이미지 사용',

		regions: '부분 효과',
		regionsHint: '이미지 위를 끌어 영역을 만든 뒤 효과를 고르세요. 그 영역 안에만 적용됩니다.',
		addBlurRegion: '이 영역 흐리게',
		addPixelRegion: '이 영역 모자이크',
		addRegion: '영역 추가',
		noRegions: '아직 영역이 없습니다.',
		removeRegion: '삭제',
		regionStrength: '세기',
		shape: '모양',
		shapeRect: '직사각형',
		shapeEllipse: '타원',
		regionBlurName: '흐리게 한 영역',
		regionPixelName: '모자이크 영역',

		batch: '이미지',
		addImages: '이미지 추가',
		removeImage: '삭제',
		exportAll: '{count}장 모두 ZIP으로 내보내기',
		appliesToAll: '설정은 이 목록의 모든 이미지에 적용됩니다.',
		exporting: '{total}장 중 {done}장 내보내는 중…',
		settingsKept: '이전 이미지의 설정을 이어받았습니다.'
	}
};
