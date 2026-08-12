import type { Translated } from './types';

export const dict: Translated = {
	site: {
		name: 'webtools',
		tagline: 'ブラウザーで動くツール集',
		description:
			'ファイル・画像・音声・文書・データを扱うツール集です。すべてブラウザー内で動作し、ファイルが端末の外に出ることはありません。',
		skipToContent: '本文へスキップ'
	},
	nav: {
		home: 'ホーム',
		allTools: 'すべてのツール',
		language: '言語',
		changeLanguage: '言語を変更',
		theme: 'テーマ',
		themeLight: 'ライト',
		themeDark: 'ダーク',
		themeSystem: 'システム'
	},
	home: {
		heading: 'ツール',
		intro: 'カテゴリーを選んでください。処理はすべて端末内で行われ、送信されません。',
		toolCount: 'ツール {count} 件'
	},
	privacy: {
		badge: '端末内で処理',
		explainer:
			'このツールはブラウザー内でファイルを処理します。サーバーには何も送信されません。'
	},
	ui: {
		example: '例',
		exampleInput: '入力',
		exampleOutput: '出力',
		howItWorks: '使い方',
		chooseFile: 'ファイルを選択',
		chooseFiles: 'ファイルを選択',
		dropHere: 'ここにファイルをドロップ、または',
		browse: '参照',
		download: 'ダウンロード',
		reset: 'リセット',
		apply: '適用',
		cancel: 'キャンセル',
		undo: '元に戻す',
		redo: 'やり直す',
		back: '戻る',
		loading: '読み込み中…',
		working: '処理中…',
		error: '問題が発生しました',
		unsupportedFile: 'この形式のファイルには対応していません。',
		comingSoon: '準備中',
		comingSoonBody: 'このツールはまだ作成されていません。上の説明は完成後の機能です。'
	},
	categories: {
		images: {
			name: '画像',
			description: '画像の切り抜き・サイズ変更・フィルター・変換。'
		},
		media: {
			name: 'メディア',
			description: '音声と動画の変換と編集。'
		},
		documents: {
			name: '文書',
			description: 'PDF やテキスト文書の閲覧・編集・変換。'
		},
		data: {
			name: 'データ',
			description: '構造化データ形式の変換と確認。'
		},
		utilities: {
			name: 'ユーティリティ',
			description: '日常の作業に役立つ小さなツール。'
		}
	},
	tools: {
		'image-editor': {
			name: '画像エディター',
			description:
				'切り抜き、サイズ変更、回転、拡大縮小、傾き、ぼかし、モザイク、フィルターを適用できます。1 枚でも一括でも処理できます。',
			exampleInput: 'カメラで撮影したままの 4000 × 3000 の写真',
			exampleOutput: '800 × 600 に切り抜き、傾きを直し、隅をぼかした画像'
		},
		'file-converter': {
			name: 'ファイル変換',
			description: '画像・音声・動画を、ページを離れずに別の形式へ変換します。',
			exampleInput: 'recording.mov',
			exampleOutput: 'recording.mp4（長さは同じ、ファイルは小さく）'
		},
		'bulk-converter': {
			name: '一括変換',
			description:
				'フォルダー全体をまとめて変換します。各フォルダーを 1 つのファイルに結合し、共通する名前を付けることもできます。',
			exampleInput: '4 つのサブフォルダーに分かれた、40 枚のスキャン JPG',
			exampleOutput: 'サブフォルダーごとに 1 つ、共通名を付けた PDF が 4 つ'
		},
		'audio-editor': {
			name: '音声エディター',
			description: '音声の切り取り、結合、ピッチや速度の変更ができます。',
			exampleInput: '冒頭に 20 秒の無音がある 3 分間の録音',
			exampleOutput: '2:40 に切り詰め、ピッチを 1 音下げたクリップ'
		},
		'pdf-studio': {
			name: 'PDF スタジオ',
			description:
				'PDF の閲覧、ページの並べ替えや削除、回転、分割、結合をブラウザー内で行えます。',
			exampleInput: '2 ページが上下逆になった 12 ページの PDF',
			exampleOutput: '向きを直した 10 ページの PDF'
		},
		'document-converter': {
			name: '文書変換',
			description: 'HTML・Markdown・PDF・プレーンテキストを相互に変換します。',
			exampleInput: '見出し・箇条書き・コードブロックを含む notes.md',
			exampleOutput: '同じ構成で組まれた notes.pdf'
		},
		'data-converter': {
			name: 'データ変換',
			description: 'CSV・JSON・YAML・XML を相互に変換し、結果をプレビューできます。',
			exampleInput: 'name・role・city の 3 列がある CSV',
			exampleOutput: 'その 3 つのキーを持つオブジェクトの JSON 配列'
		},
		calculator: {
			name: '電卓',
			description: '入力した式をグラフに描き、結果の形を目で確かめられる電卓です。',
			exampleInput: 'y = sin(x) / x',
			exampleOutput: '計算結果と、表示範囲に描かれた曲線'
		},
		'media-fetch': {
			name: 'メディア取得',
			description:
				'直接リンクからメディアをダウンロードします。配信元がクロスオリジン要求を許可している場合のみ動作し、YouTube などからは取得できません。',
			exampleInput: '許可された配信元にある .mp3 への直接リンク',
			exampleOutput: '同じファイルがダウンロードフォルダーに保存されます'
		},
		'hash-generator': {
			name: 'ハッシュ生成',
			description: 'テキストやファイルの SHA-1・SHA-256・SHA-512 を計算します。',
			exampleInput: 'archive.zip',
			exampleOutput: '公開値と照合できる SHA-256 のダイジェスト'
		},
		'base64-converter': {
			name: 'Base64 変換',
			description: 'テキストやファイルを Base64 に変換し、元に戻すこともできます。',
			exampleInput: '2 KB の PNG アイコン',
			exampleOutput: 'CSS にそのまま貼り付けられるデータ URI'
		},
		'qr-code': {
			name: 'QR コード',
			description:
				'テキスト・リンク・連絡先から QR コードを生成し、画像として保存できます。',
			exampleInput: 'URL と指定したサイズ',
			exampleOutput: 'そのサイズの PNG または SVG の QR コード'
		},
		'colour-converter': {
			name: '色変換',
			description:
				'HEX・RGB・HSL・OKLCH を相互に変換し、WCAG の基準に対するコントラスト比を確認できます。',
			exampleInput: '白背景の上の #1e5fa8',
			exampleOutput: 'rgb(30 95 168)、コントラスト比 6.45:1、AA 適合'
		},
		'text-diff': {
			name: 'テキスト比較',
			description: '2 つのテキストを比較し、変更箇所を強調表示します。',
			exampleInput: '設定ファイルの 2 つのバージョン',
			exampleOutput: '追加と削除を示した行単位の差分'
		},
		'exif-viewer': {
			name: 'EXIF ビューアー',
			description: '写真に埋め込まれたメタデータを確認し、それを削除した複製を保存します。',
			exampleInput: 'GPS 座標とカメラのシリアル番号を含む写真',
			exampleOutput: '読み取れるメタデータと、それを除いた複製'
		}
	},
	toolUi: {
		input: '入力',
		output: '出力',
		copy: 'コピー',
		copied: 'コピーしました',
		clear: 'クリア',
		swap: '入れ替え',
		mode: 'モード',
		from: '変換元',
		to: '変換先',
		auto: '自動判別',
		detected: '{format} と判別',

		original: '変更前',
		changed: '変更後',
		line: '行',
		addedCount: '{count} 行追加',
		removedCount: '{count} 行削除',
		identical: '2 つのテキストは同じです。',
		approximate: '大きすぎるため厳密に比較できません。行ごとに比較しました。',

		algorithm: 'アルゴリズム',
		hashFile: 'ファイルを使う',

		encode: 'エンコード',
		decode: 'デコード',
		encodeFile: 'ファイルをエンコード',
		asDataUri: 'データ URI として',
		invalidBase64: '有効な Base64 ではありません。',

		foreground: '文字色',
		background: '背景色',
		sampleLarge: '大きな文字の見本',
		sampleNormal: 'ページの大部分で使われる大きさの本文テキストです。',
		normalTextAa: '通常の文字, AA',
		largeTextAa: '大きな文字, AA',
		normalTextAaa: '通常の文字, AAA',
		largeTextAaa: '大きな文字, AAA',
		passes: '適合',
		fails: '不適合',
		invalidColour: 'この色は読み取れません。HEX・RGB・HSL・OKLCH のいずれかで入力してください。',


		expression: '式',
		whatYouCanType: '入力できるもの',
		calculatorHelp:
			'+ - * / % と ^ による四則演算、括弧、および sin, cos, tan, asin, acos, atan, sinh, cosh, tanh, sqrt, cbrt, abs, exp, ln, log, log2, floor, ceil, round, sign, min, max, pow, atan2, hypot, mod の各関数が使えます。定数 pi・e・tau も利用できます。式のどこかに x を書くと、計算ではなくグラフが描かれます。2x や 3sin(x) もそのまま書けます。',
		plotAlt: '{expression} のグラフ',



		audioDrop: '音声をここにドロップして開始',
		audioFormats: 'ブラウザーが復号できる形式なら何でも — MP3・WAV・FLAC・OGG・M4A。送信は行われません。',
		audioUndecodable: 'ブラウザーが {name} を復号できませんでした。',
		audioTotal: '全体 {time}',
		audioStart: '開始',
		audioEnd: '終了',
		audioSpeed: '速度',
		audioPitch: '音の高さ',
		semitones: '{value} 半音',
		audioFadeIn: 'フェードイン',
		audioFadeOut: 'フェードアウト',
		audioNormalise: '音量をそろえる',
		audioAdd: '音声を追加',
		audioRender: '書き出し処理',
		audioMoveUp: '{name} を前へ',
		audioMoveDown: '{name} を後ろへ',
		audioWavOnly:
			'書き出しは非圧縮の WAV です。MP3 や AAC を書き出すにはエンコーダーのライブラリが必要で、読み込みが重くなります。',
		waveformAlt: 'つないだ音声の波形。残す範囲を強調表示しています',

		exifDrop: 'JPEG をここにドロップしてメタデータを読み取る',
		exifOnlyJpeg: 'ここで読み取れるのは JPEG のみです。PNG と WebP はメタデータの持ち方が異なります。',
		exifNone: 'このファイルに読み取れるメタデータはありません。',
		exifSensitiveCount:
			'このうち {count} 件は人物・場所・特定の機器を示します。下で印を付けています。',
		exifSensitive: '個人が特定される情報',
		exifCoordinates: '撮影された場所',
		exifTag: 'タグ',
		exifValue: '値',
		exifDownloadClean: 'メタデータを除いた複製を保存',
		exifLossless:
			'複製はメタデータの領域だけを取り除き、画像データはバイト単位でそのまま写すので、画質は変わりません。',
		exifWouldSave: '{total} のうち {size} を削除',

		corsExplainer:
			'ファイルへの直接リンクを取得します。配信元がクロスオリジン要求を許可している場合にのみ動作し、YouTube や多くの配信サイトは許可していません。サーバーを経由せず、ブラウザーが直接ダウンロードします。',
		directUrl: 'ファイルの直接 URL',
		fetch: '取得',
		badUrl: '有効な http または https のアドレスではありません。',
		fetchStatus: 'サーバーがステータス {status} を返しました。',
		corsBlocked:
			'ブラウザーがそのファイルを読み取れませんでした。配信元がクロスオリジン要求を拒否している可能性が高く、ページ側のコードでは回避できません。',





		docMarkdown: 'Markdown',
		docHtml: 'HTML',
		docText: 'プレーンテキスト',
		docOpenFile: 'ファイルを開く',
		docDownload: '{format} をダウンロード',
		docToPdf: 'PDF として保存',
		docShowPreview: 'プレビューを表示',
		docPreview: 'プレビュー',
		docPdfNote:
			'PDF はブラウザーの印刷ダイアログを通ります。そこで「PDF として保存」を選んでください。ブラウザー自身の組版を使うため、選択できる本物の文字・適切な改ページ・ハイフネーションが得られます。Markdown 内の生の HTML はそのまま通さずエスケープし、プレビューは安全な要素の許可リストのみを描画します。',

		pdfDrop: 'PDF をここにドロップして開始',
		pdfDropHint: '複数入れると結合できます。書き出す前にページの並べ替え・回転・複製・削除ができます。',
		pdfUnreadable: '{name} を読み取れませんでした。',
		pdfPageCount: '{count} ページ',
		pdfSelected: '{count} 件選択中',
		pdfAddPdf: '別の PDF を追加',
		pdfSelectAll: 'すべて選択',
		pdfSelectNone: '選択を解除',
		pdfActsOnSelected: '操作は選択したページに適用されます。',
		pdfActsOnAll: '何も選択されていないため、操作はすべてのページに適用されます。',
		pdfReverse: '順序を逆にする',
		pdfDelete: 'ページを削除',
		pdfMoveEarlier: '前へ移動',
		pdfMoveLater: '後ろへ移動',
		pdfDuplicate: '複製',
		pdfExportAs: '書き出し方',
		pdfSplitSingle: '1 つの PDF',
		pdfSplitEach: '1 ページごとに 1 つ',
		pdfSplitRanges: '範囲で分割',
		pdfRanges: '範囲',
		pdfRangesHint: '番号は上に表示されている順序を指します。例: 1-3, 5, 8-10 で 3 ファイルになります。',
		pdfExport: '書き出す',
		pdfNothingToExport: 'その範囲に該当するページがありません。',

		convDrop: '変換したいファイルをここにドロップ',
		convFormats: '画像・音声・動画。すべてお使いの端末内で変換します。',
		convTarget: '変換先',
		convAudioBitrate: '音声ビットレート',
		convMaxDimension: '長辺',
		convOriginalSize: '元のサイズ',
		convExtractAudio: '映像は破棄され、音声だけが残ります。',
		convEngineWeight:
			'これにはメディアエンジンが必要です。約 31 MB の初回ダウンロードで、以後はキャッシュされます。単純な画像変換では使いません。',
		convEngineDownloading: 'メディアエンジンを取得中…',
		convEngineStarting: 'メディアエンジンを起動中…',
		convEngineFailed: 'メディアエンジンを起動できませんでした。',
		convNotIsolated:
			'このページはクロスオリジン分離されていないため、マルチスレッドの高速エンジンを利用できません。ここでは音声と動画の変換はできません。',
		convAddMore: 'ファイルを追加',
		convRun: '{format} に変換',
		convDone: '{count} 件を変換',

		bulkIntro:
			'フォルダーを指定し、何をするかを記述して、書き込む前にプレビューで確認してください。ルールは重ねられるので、1 つのファイルから複数の結果を作れます。',
		bulkPickFolder: 'フォルダーを選ぶ',
		bulkPickFolderRead: 'フォルダーを選ぶ（読み取りのみ）',
		bulkNoWriteSupport:
			'このブラウザーはフォルダーへの書き戻しに対応していないため、結果は構造を保った ZIP で渡されます。その場での書き込みには Chrome か Edge が必要です。',
		bulkFileCount: 'ファイル {count} 件',
		bulkRules: 'ルール',
		bulkAddRule: 'ルールを追加',
		bulkRemoveRule: 'ルールを削除',
		bulkNewRule: '新しいルール',
		bulkRuleName: 'ルール名',
		bulkEnabled: '有効',
		bulkExtensions: '拡張子',
		bulkFolderGlob: 'フォルダーのパターン',
		bulkNamePattern: '名前のパターン（正規表現）',
		bulkGroup: 'まとめ方',
		bulkGroup_per_folder: 'フォルダーごとに 1 つ',
		bulkGroup_per_file: 'ファイルごとに 1 つ',
		bulkAction: '作るもの',
		bulkAction_pdf: 'PDF',
		bulkAction_jpeg: 'JPEG',
		bulkAction_png: 'PNG',
		bulkAction_webp: 'WebP',
		bulkAction_copy: 'そのままコピー',
		bulkSort: '並び順',
		bulkSort_natural: '自然順（10 ページより 2 ページが先）',
		bulkSort_name: '名前',
		bulkSort_modified: '更新日時',
		bulkDestination: '置き場所',
		bulkBase_same: '同じフォルダー',
		bulkBase_parent: '親フォルダー',
		bulkBase_root: '一番上のフォルダー',
		bulkBase_mirror: '新しいフォルダー（同じ構造）',
		bulkBase_flat: '新しいフォルダー（すべて一箇所）',
		bulkNewRoot: '新しいフォルダー名',
		bulkTemplate: '名前',
		bulkTemplateTokens:
			'{common} 名前の共通部分 · {folder} · {parent} · {stem} · {n} または {n:03} · {1} {2} 正規表現のグループ',
		bulkPreview: 'プレビュー',
		bulkWillCreate: '{count} 件を作成',
		bulkUntouched: '{count} 件はそのまま',
		bulkWillBeCreated: 'が作成されます',
		bulkFromFiles: '{count} 件から',
		bulkConflicts: '{count} 件の出力が互いに同じ場所に重なります。',
		bulkOverwrites: '{count} 件の出力が既存のファイルを上書きします。',
		bulkBlocked: 'フォルダーに書き込む前に上の衝突を解消してください。ZIP はそのまま取得できます。',
		bulkWriteToFolder: 'フォルダーに書き込む',
		bulkDownloadZip: 'ZIP でダウンロード',
		bulkWritten: '{count} 件のファイルを書き込みました。',
		bulkFailed: '{count} 件が失敗',

		usePattern: 'パターンを複数の URL に展開する',
		urlPattern: 'URL パターン',
		patternHelp:
			'連番には [1-19]、選択肢には {a,b} を使います。先頭の 0 は保たれ、[001-012] は 001 から 012 になります。いくつでも組み合わせられます。',
		patternNotRegex:
			'これは範囲展開であり、正規表現ではありません。正規表現は文字列を照合しますが生成はしないため、そこから列挙することはできません。正規表現の [1-19] は文字 1 と 9 だけを表します。',
		patternCount: '{count} 件の URL に展開',
		patternCapped: '上限 {max} 件',
		patternBadRange: '範囲は [1-19] のように、小さい数を先に書いてください。',
		patternBadChoice: '選択肢は {a,b,c} のように書き、空の項目は置けません。',
		patternUnclosed: '括弧が開いたまま閉じられていません。',
		fetchedCount: '{count} 件取得',
		fetchFailedCount: '{count} 件は取得できませんでした',
		downloadAllZip: '{count} 件すべてを ZIP でダウンロード',

		fileName: '名前',
		fileType: '種類',
		fileSize: 'サイズ',

		content: '内容',
		errorCorrection: '誤り訂正',
		errorCorrectionHint:
			'高いほど汚れや傷に強くなりますが、入る文字数は減ります。通常は M で十分です。',
		moduleSize: 'モジュールの大きさ',
		downloadPng: 'PNG をダウンロード',
		downloadSvg: 'SVG をダウンロード',
		qrVersion: 'バージョン {version}、レベル {level}',
		qrAlt: '{content} の QR コード',
		qrTooLong:
			'バージョン 10 の QR コードに収まりません。文字を減らすか、誤り訂正のレベルを下げてください。'
	},
	editor: {
		title: '画像エディター',
		dropPrompt: '画像をここにドロップして開始',
		dropHint: 'PNG・JPEG・WebP・GIF・AVIF・SVG に対応。送信は行われません。',
		tabTransform: '変形',
		tabFilters: 'フィルター',
		tabEffects: '効果',
		tabExport: '書き出し',
		crop: '切り抜き',
		cropHint: '画像上をドラッグして範囲を選びます。',
		cropApply: '選択範囲で切り抜く',
		cropClear: '選択を解除',
		resize: 'サイズ変更',
		width: '幅',
		height: '高さ',
		lockAspect: '縦横比を固定',
		rotate: '回転',
		rotateLeft: '左に回転',
		rotateRight: '右に回転',
		flipHorizontal: '左右反転',
		flipVertical: '上下反転',
		scale: '拡大縮小',
		skew: '傾き',
		skewX: '水平方向の傾き',
		skewY: '垂直方向の傾き',
		brightness: '明るさ',
		contrast: 'コントラスト',
		saturation: '彩度',
		hueRotate: '色相',
		grayscale: 'グレースケール',
		sepia: 'セピア',
		invert: '階調反転',
		blur: 'ぼかし',
		pixelate: 'モザイク',
		pixelSize: 'モザイクの粗さ',
		format: '形式',
		quality: '画質',
		exportAs: '{format} で書き出す',
		originalSize: '元のサイズ: {width} × {height}',
		currentSize: '現在: {width} × {height}',
		estimatedSize: '約 {size}',
		degrees: '{value}°',
		percent: '{value}%',
		pixels: '{value} px',
		resetAll: 'すべての変更をリセット',
		replaceImage: '別の画像を使う',

		regions: '部分的な効果',
		regionsHint: '画像上をドラッグして範囲を作り、効果を選びます。その範囲の中だけに適用されます。',
		addBlurRegion: 'この範囲をぼかす',
		addPixelRegion: 'この範囲にモザイクをかける',
		addRegion: '範囲を追加',
		noRegions: '範囲はまだありません。',
		removeRegion: '削除',
		regionStrength: '強さ',
		shape: '形',
		shapeRect: '長方形',
		shapeEllipse: '楕円',
		regionBlurName: 'ぼかした範囲',
		regionPixelName: 'モザイクの範囲',

		batch: '画像',
		addImages: '画像を追加',
		removeImage: '削除',
		exportAll: '{count} 枚すべてを ZIP で書き出す',
		appliesToAll: '設定はこの一覧のすべての画像に適用されます。',
		exporting: '{total} 枚中 {done} 枚を書き出し中…',
		settingsKept: '前の画像の設定を引き継ぎました。'
	}
};
