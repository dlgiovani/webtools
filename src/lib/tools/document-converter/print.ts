/**
 * PDF output by handing the document to the browser's own print engine.
 *
 * The alternative was drawing text with pdf-lib, which means implementing line
 * breaking, hyphenation, widow control and page breaking by hand — badly. The browser
 * already has a typesetter, and using it gives real text (selectable, searchable)
 * rather than a picture of text. The cost is one print dialog the visitor has to
 * confirm, which is stated in the UI rather than hidden.
 *
 * Printing happens in an off-screen iframe so the page itself is never disturbed.
 */

/** Print stylesheet. Serif body, sensible margins, no orphaned headings. */
const PRINT_CSS = `
@page { margin: 20mm 18mm; }

html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

body {
	font-family: Georgia, 'Times New Roman', serif;
	font-size: 11.5pt;
	line-height: 1.55;
	color: #111;
	margin: 0;
	hyphens: auto;
}

h1, h2, h3, h4, h5, h6 {
	font-family: 'Segoe UI', Helvetica, Arial, sans-serif;
	line-height: 1.2;
	margin: 1.4em 0 0.5em;
	/* A heading alone at the foot of a page is the classic print defect. */
	break-after: avoid-page;
	break-inside: avoid-page;
}

h1 { font-size: 20pt; margin-top: 0; }
h2 { font-size: 15pt; }
h3 { font-size: 12.5pt; }

p { margin: 0 0 0.75em; orphans: 3; widows: 3; }

a { color: #14448c; text-decoration: underline; }

code, pre {
	font-family: 'Cascadia Mono', Consolas, 'Courier New', monospace;
	font-size: 9.5pt;
}

pre {
	background: #f4f4f4;
	padding: 8pt 10pt;
	white-space: pre-wrap;
	word-wrap: break-word;
	break-inside: avoid-page;
}

code { background: #f4f4f4; padding: 0 2pt; }
pre code { background: none; padding: 0; }

blockquote {
	margin: 0 0 0.75em;
	padding-left: 10pt;
	border-left: 2pt solid #ccc;
	color: #444;
}

ul, ol { margin: 0 0 0.75em; padding-left: 18pt; }
li { margin-bottom: 0.2em; }

img { max-width: 100%; height: auto; break-inside: avoid-page; }

table {
	width: 100%;
	border-collapse: collapse;
	margin: 0 0 0.75em;
	font-size: 10pt;
	break-inside: avoid-page;
}

th, td { border: 0.5pt solid #999; padding: 4pt 6pt; text-align: left; vertical-align: top; }
th { background: #eee; font-weight: 600; }

hr { border: 0; border-top: 0.5pt solid #999; margin: 1.2em 0; }
`;

/**
 * Opens the print dialog for the given HTML.
 *
 * The caller must pass **sanitised** HTML: this writes it into a document that the
 * browser then renders.
 */
export function printHtml(html: string, title: string): void {
	const frame = document.createElement('iframe');
	frame.setAttribute('aria-hidden', 'true');
	frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';

	document.body.appendChild(frame);

	const doc = frame.contentDocument;
	if (!doc) {
		frame.remove();
		return;
	}

	doc.open();
	doc.write(
		`<!doctype html><html><head><meta charset="utf-8" />` +
			`<title>${title.replace(/[<>&"]/g, '')}</title>` +
			`<style>${PRINT_CSS}</style></head><body>${html}</body></html>`
	);
	doc.close();

	const go = () => {
		frame.contentWindow?.focus();
		frame.contentWindow?.print();
		// The dialog is modal, but removing the frame immediately can cancel the job in
		// some browsers, so leave it a moment.
		setTimeout(() => frame.remove(), 60_000);
	};

	// Images must be laid out before printing or they come out blank.
	if (doc.readyState === 'complete') setTimeout(go, 120);
	else frame.onload = () => setTimeout(go, 120);
}

/** A complete, self-contained HTML file for download, carrying the same styling. */
export function standaloneHtml(body: string, title: string): string {
	const safeTitle = title.replace(/[<>&"]/g, '');
	return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${safeTitle}</title>
<style>
body { max-width: 42rem; margin: 3rem auto; padding: 0 1.25rem;
  font-family: Georgia, 'Times New Roman', serif; font-size: 1.05rem; line-height: 1.6; color: #1a1a1a; }
h1, h2, h3, h4, h5, h6 { font-family: 'Segoe UI', Helvetica, Arial, sans-serif; line-height: 1.2; }
pre { background: #f4f4f4; padding: 0.75rem 1rem; overflow-x: auto; }
code { font-family: 'Cascadia Mono', Consolas, monospace; font-size: 0.9em; }
pre code { background: none; padding: 0; }
blockquote { margin: 0 0 1rem; padding-left: 1rem; border-left: 3px solid #ccc; color: #444; }
table { width: 100%; border-collapse: collapse; }
th, td { border: 1px solid #bbb; padding: 0.4rem 0.6rem; text-align: left; }
th { background: #eee; }
img { max-width: 100%; height: auto; }
</style>
</head>
<body>
${body}
</body>
</html>
`;
}
