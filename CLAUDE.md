# webtools

A multipurpose tool site. Every tool runs entirely in the browser — no file ever
reaches a server. See `QUICKSTART.md` for the original brief.

## Stack

SvelteKit 2 (Svelte 5 runes) + TypeScript + Vite. SSR throughout. No CSS framework;
the design system is hand-written in `src/app.css`.

```
npm run dev      # dev server
npm run check    # svelte-check — must stay at 0 errors, 0 warnings
npm run build    # production build
```

## Non-negotiables

1. **Client-side only.** No tool may upload a file. If something genuinely cannot be
   done in the browser, scope it down or drop it — do not add a server round-trip.
   (Media fetch is deliberately limited to CORS-permitting hosts for this reason;
   it cannot work on YouTube and the copy says so.)
2. **WCAG AA.** Verified with Lighthouse, currently 100. Contrast ratios are
   computed, not eyeballed — see the palette note below.
3. **All six locales stay in sync.** A missing key is a type error, not a blank string.

## Design system — Metro / Nokia Lumia

`src/app.css` holds every token. The rules the look depends on:

- Flat rectangles. No border-radius, no shadows, no gradients on UI surfaces.
- Weight contrast does the work: headings are `font-weight: 200–300` at large sizes.
- Panorama headings are lowercase and oversized.
- Tiles scale *down* on press (`transform: scale(0.96)`), never lift.

**Palette caveat.** The authentic Lumia accents fail AA against white text —
`#fa6800` is 2.98:1 and `#f0a30a` is 2.11:1. So `--accent-*` are darkened variants
(all ≥ 5.7:1 on white) used for tile fills, and `--bright-*` keep the original vivid
values for non-text use only (focus rings, rules, icons) where 3:1 applies.
Do not swap one for the other.

## i18n

`en-GB`, `pt-PT`, `de-DE`, `ja-JP`, `ko-KR`, **`fr-CA`** (Canadian French — OQLF
terminology, not Metropolitan French).

- `src/lib/i18n/dictionaries/en-gb.ts` is the canonical shape. Others are typed
  `Translated`, which widens its literals to `string`, so they must match its keys.
- `t()` takes typed dot-paths (`t('editor.rotateLeft')`); a bad key fails the build.
- Each locale is a separate dynamic import — a visitor downloads only their own strings.
- Routing is `/{locale}/{category}/{tool}`, with `src/params/locale.ts` keeping the
  `[locale=locale]` segment from swallowing non-locale paths.
- **Locale resolution order: cookie → `Accept-Language` → `en-gb`.** The cookie is what
  SSR reads; localStorage is mirrored alongside it. A bare path like `/images/x` is
  redirected to the visitor's locale rather than 404ing.

## Adding a tool

1. Add the entry to `TOOLS` in `src/lib/tools/registry.ts` (id, category, accent,
   status, icon). `status: 'planned'` renders the description plus an honest placeholder.
2. Add `name`, `description`, `exampleInput`, `exampleOutput` under `tools.<id>` in
   **all six** dictionaries. Every tool must have a title, description and a worked
   example — that is a product requirement, not a nicety.
3. When building it, flip `status` to `'ready'` and lazy-load the component from
   `src/routes/[locale=locale]/[category]/[tool]/+page.svelte`, so planned tools never
   ship the tool's bundle.

Icons live in `src/lib/components/Icon.svelte` as 24×24 monoline paths.

## Image editor — the reference implementation

`src/lib/tools/image-editor/`. Other tools follow its shape: a pure, testable
module plus a thin Svelte component.

- `render.ts` is pure — `(source, state, scale) → { canvas, matrix }`. One pass:
  crop → transform → resize → filter → pixelate → regional effects.
- Rotation, flip and skew compose into a single `DOMMatrix`; the output size comes
  from that matrix's bounding box.
- Previews render at ≤ 1400px (`MAX_PREVIEW`); export always renders at `scale = 1`.
  Blur is multiplied by `scale` or the preview would lie about the result.
- The returned `matrix` is inverted to map crop-drag coordinates back to source
  pixels, so cropping stays correct after a rotation.
- Crop is also settable via number fields — a pointer-only crop would fail WCAG 2.1.1.

**Regional effects.** `EditState.regions` holds rect/ellipse areas in *source* pixels.
`compositeRegions` builds a whole-canvas copy carrying the effect, then blits it back
through a clip path laid out under the same matrix — so a region stays anchored through
rotation and skew. Regions are built from the running canvas, so overlaps compound.
Outlines are drawn on the *displayed* copy only and never reach an export.

**One state, many images.** `items` is a queue; a single `edit` drives all of them.
`carryOver(previous, from, to)` re-anchors it: geometry (crop, regions) rescales
proportionally, effect *strengths* carry across untouched — they are output-space
values the user tuned by eye. This is what makes both "keep my edits when I switch
image" and batch export work; they are the same mechanism.

Batch export uses `src/lib/files/zip.ts`, a dependency-free ZIP writer (stored, no
deflate — the payloads are already-compressed images). No ZIP64: 4 GB / 65,535 entries.

## Verifying tools

Prefer checking against something that knows nothing about our code:

- QR codes → render to PNG and decode with `zbarimg`.
- YAML → parse our output with Python's `pyyaml` and compare to the source JSON.
- Hashes → compare with `sha256sum` and friends.
- Base64 → compare with `base64 -w0`.
- Pure modules run under `npx tsx` directly; import them by absolute path.

## Gotchas hit already

- `URL.revokeObjectURL` must **not** be called in the same tick as the download
  `click()`; it cancels the download. Deferred by 60s.
- The generic `button.selected` fill leaked into the tablist and rendered black on
  black. Tabs explicitly reset `background`.
- `line-break: strict` is set globally — Japanese must not start a line with `ー`.
- **QR format information** cost two bugs: the second copy splits 7 + 8, not 8 + 7
  (the extra bit overwrote the always-dark module), and the bits are written
  **most-significant first**, so slot `p` carries bit `14 - p`. Neither shows up in a
  self-consistent round-trip — only an external decoder catches them.
- `qrencode` picks alphanumeric mode for uppercase input while we always use byte
  mode, so its codewords legitimately differ from ours. Don't chase that as a bug.
- Lazily-loaded tools caused a 0.10 CLS; `.tool-slot` reserves `min-height`.
- Toolbar `querySelectorAll('select')` in a test will also match the locale picker.
- EXIF stripping copies bytes and drops segments rather than re-encoding through a
  canvas, so the compressed scan data is preserved exactly. Verified by comparing the
  post-SOS bytes: identical after stripping, different after a re-encode.
- Don't "prove" losslessness by comparing pixels of a synthetic gradient — it
  survives re-encoding too, so the test shows nothing. Compare the scan bytes.
- Don't grep raw PDF bytes for `/Rotate` and conclude rotation was lost: pdf-lib
  writes the page tree into compressed object streams. Ask `pdfinfo -f 1 -l N`, or
  check that the rendered page comes out landscape.
- The shell here is **zsh**: an unquoted `$args` string is *not* word-split, so
  accumulating file lists in a variable silently passes one giant filename. Use an
  array (`X=(a b c)` then `"${X[@]}"`) or explicit arguments.
- `pkill -f "vite dev"` and `pgrep -f "vite dev"` match the shell running them, because
  its own command line contains the pattern. The shell dies (exit 143/144) before the
  target does. Find the PID first, then `kill <pid>`.
- `cd X && …` does not hold across a compound command here — the cwd resets. Do path
  work inside a single script (Python `os.chdir`) rather than relying on it.
- `TaskStop` ends the shell it started, not the process tree below it. A `python3 x.py`
  or `npm run dev` child survives. Confirm with `ps` before believing it stopped.
- A Lighthouse **navigation** audit scoring 0 across every category with *0 passed and
  0 failed* is a failed run, not a result — check `runtimeError`. `NO_FCP` means the
  page never painted, which happens when the screen is off or the machine suspends.
  Use `mode: 'snapshot'`, or make sure the display is on.
- Order matters when tidying generated Markdown: strip trailing whitespace *before*
  collapsing blank runs, or lines of spaces become blank lines after the collapse has
  already passed.

## Hosting

Self-hosted on Oracle Cloud with `adapter-node`. `npm run build` then
`node build/index.js` (honours `PORT`).

**Cross-origin isolation is scoped per route**, in `hooks.server.ts` via
`ISOLATED_ROUTES`. Only `/file-converter` and `/bulk-converter` send
`Cross-Origin-Opener-Policy: same-origin` + `Cross-Origin-Embedder-Policy:
require-corp`, which is what re-enables `SharedArrayBuffer` for ffmpeg.wasm's
threaded build.

Keep that list minimal: **an isolated page cannot carry third-party ads, embeds or
analytics**, and it breaks popup-based logins by nulling `window.opener`. Every other
route stays un-isolated and monetisable. Verify with `window.crossOriginIsolated` in
the browser, not by checking that the headers are present — the headers being sent is
not the same as isolation engaging.

## File converter — ffmpeg.wasm

Two engines by design. Plain image-to-image goes through a canvas: instant, and the
31MB core is never fetched. Audio and video go through the threaded ffmpeg.wasm,
loaded on first actual need. The UI tags each result with the engine that produced it.

**Getting the worker to start took three separate fixes.** The failure mode each time
was a silent hang or an empty error, never a useful message, so record them:

1. Vite pre-bundles `@ffmpeg/ffmpeg` into `.vite/deps/`, which rewrites
   `new URL('./worker.js', import.meta.url)` to a path that does not exist. The worker
   never spawns and `load()` waits forever. Hence `optimizeDeps.exclude`.
2. Served unbundled, Vite injects its HMR client into the worker script. That client
   touches `document`, which a worker does not have, so it throws on load. Importing
   the path directly is not an option either — it is absent from the package
   `exports` map. Hence `scripts/copy-ffmpeg.mjs` bundling the worker into `static/`.
3. Spawning that file from its `/ffmpeg/…` URL still failed, with an error event
   carrying no message, filename or line — the signature of a policy refusal on a
   cross-origin-isolated page. Fetched into a blob URL it starts fine, which is the
   route the core files already took.

`scripts/copy-ffmpeg.mjs` runs on `prepare` and `prebuild`. It copies the core and
bundles the class worker with Vite's own build API — note the entry and `outDir` must
be **relative to the project root**, since the bundler resolves them against its root.
`static/ffmpeg/` is gitignored; the core is ~31MB and does not belong in the repo.

## Document converter

Everything routes through HTML, so there are three converters rather than nine:
Markdown→HTML, HTML→Markdown, HTML→text (plus text→HTML).

**Raw HTML inside Markdown is escaped, not passed through.** Most Markdown tools allow
it; this one does not, because the result is rendered as a live preview and a document
a visitor opens from anywhere could otherwise run script in their page. `sanitize.ts`
is the second layer, an allowlist for HTML *input* — allowlists fail closed, blocklists
fail open the moment a new element appears. The preview passes through the sanitiser
even when the HTML came from our own escaping converter; two cheap layers beat one that
has to be perfect. Dropping an element keeps its text: removing a wrapper should not
silently delete words.

**PDF goes through the browser's print engine**, in an off-screen iframe with a print
stylesheet. Drawing text with pdf-lib would mean hand-rolling line breaking,
hyphenation, orphan/widow control and page breaking — badly. The browser already has a
typesetter, and the result is real selectable text rather than a picture of text. The
cost is one print dialog, stated in the UI rather than hidden.

## PDF studio

`pdf.ts` rewrites documents with pdf-lib; `thumbnails.ts` renders with pdf.js. Split
files on purpose — neither library does the other's job, and keeping them apart stops
the heavy renderer being pulled in by code that only assembles a document.

The working state is a flat list of page references (`docId`, `index`, extra
`rotation`). Reorder, rotate, delete, duplicate, split and merge are all array
manipulation; only export touches PDF structure.

`buildPdf` does one `copyPages` call per reference, appended in order. Batching per
source document would let pdf-lib share embedded resources, but then pages arrive
grouped by source and need shuffling afterwards — and a page listed twice needs its
own copy regardless. Copying in order is plainly correct; the cost is a font shared
across pages may be embedded more than once.

pdf.js takes ownership of the buffer it is given, so `openForRender` hands it a
`.slice()` — otherwise the bytes pdf-lib needs at export time come back detached.

Unlike ffmpeg, pdfjs-dist has no `exports` map, so `?url` on its worker path just
works, and this route is not cross-origin isolated so none of the COEP workarounds
apply.

## Bulk converter

Split deliberately in two:

- `engine.ts` is pure. Tree + rules in, planned outputs out. It touches nothing, which
  is what makes a dry-run preview possible — and a preview is not optional when the
  tool writes into someone's own folders.
- `execute.ts` reads the tree, produces bytes and puts them somewhere.

Rules stack, so one input can yield several outputs. A rule is
select (extensions / folder glob / name regex / depth) → group (per-file or
per-folder) → action → destination (same, parent, root, mirror, flat) + name template.

Details that matter and are easy to get wrong:

- **Natural sort.** `pag 10` must follow `pag 9`, not `pag 1`. Lexicographic order
  silently ruins the page order of every merged PDF.
- **`{common}`** is the longest common substring of the input names, trimmed of
  separators; it returns `''` below three characters, because two unrelated names
  nearly always share a letter by chance. The planner falls back to the folder name.
- **Conflicts and overwrites are computed and shown before writing**, and writing into
  the folder is blocked while either exists. The ZIP path stays available since it
  cannot clobber anything.
- Merging accepts PDFs among the inputs (`copyPages`), so "merge this folder" works on
  mixed content. JPEG and PNG embed without re-encoding.

Writing back into the picked folder needs the File System Access API — Chromium only.
Elsewhere the same plan is delivered as a structured ZIP; the UI says which is in use.

## Media fetch — pattern expansion, not regex

`src/lib/tools/media-fetch/pattern.ts` expands `[1-19]` ranges and `{a,b}`
alternatives into a concrete URL list.

**This is deliberately not a regular expression, and the distinction matters.** A
regex *matches* text; it cannot *generate* it — the language a regex accepts is
usually infinite, so there is nothing to enumerate. `[1-19]` in real regex syntax
means the characters `1` and `9` only. Users asking for "regex" here almost always
mean shell/`wget` range expansion, which is what this implements. The UI says so.

Guards worth keeping: expansion is opt-in via a checkbox so ordinary URLs containing
brackets are untouched; `MAX_URLS` caps generation at 500 while `total` still reports
the true count; fetches run sequentially with a 120 ms gap. Failures are listed per
URL rather than swallowed. Batch results reuse `zip.ts`.

## Calculator

Superscripts are rewritten before tokenising: `expandSuperscripts` turns `x²` into
`x^(2)`. The brackets are load-bearing — `x²³` is x to the 23rd and `x⁻¹` is a
reciprocal, both of which bind wrongly without them. Covers `¹²³` from Latin-1 and
`⁰⁴–⁹⁺⁻` from the Superscripts block.

Parsing is recursive descent, never `eval`, so nothing typed can reach page scope.

## Audio editor

`src/lib/tools/audio-editor/`. Web Audio only — decode, `OfflineAudioContext`,
hand-written 16-bit WAV header. No codec library, so nothing large downloads.

**Speed and pitch are independent, and getting there needed a real time-stretcher.**
Resampling changes both at once: play twice as fast and the pitch doubles too, so
"resample then resample back" cancels out completely and does nothing. The chain is
now: resample by the pitch ratio (moves pitch, and duration as a side effect), then
overlap-add stretch by `ratio / speed` to land on the duration the user asked for.
When a pitch shift and a speed change happen to cancel, the factor is exactly 1 and
no stretching runs — best possible quality for free.

`stretchChannel` is WSOLA: Hann grains at a fixed synthesis hop, with a short
correlation search picking the splice offset that best matches what is already
written. Export is WAV only; MP3/AAC would need an encoder library.

## Status

**All fifteen tools are built.** `status: 'planned'` remains supported in the registry
for anything added later.

Known limits worth stating rather than hiding: the YAML parser handles block style
plus flow collections, but not anchors, aliases or block scalars (`|`, `>`); the QR
encoder covers versions 1–10 in byte mode; hashing offers only what Web Crypto does,
so there is no MD5; EXIF reading is JPEG-only; audio exports WAV only.

Heavy conversion tools (`file-converter`, `bulk-converter`, `audio-editor`) will need
ffmpeg.wasm, which requires COOP/COEP headers for `SharedArrayBuffer` — that will
constrain the adapter and hosting choice. The project still uses `adapter-auto`.
