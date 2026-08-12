# webtools

Multipurpose handy webtools that run locally in your browser.

Nothing is uploaded — every tool processes your files on your own device.

## Tools

**Images** — image editor · EXIF viewer · QR code
**Media** — file converter · bulk converter · audio editor · media fetch
**Documents** — PDF studio · document converter
**Data** — data converter · text diff
**Utilities** — calculator · hash generator · Base64 converter · colour converter

Currently built: **image editor** (crop, resize, rotate, flip, scale, skew, filters,
blur, pixelate, blur/pixelate confined to a selected area, batch editing with ZIP
export), **audio editor** (trim, stitch, independent speed and pitch, fades),
**EXIF viewer** (read metadata, save a losslessly stripped copy), **calculator**
(with plotting), **data converter**, **text diff**, **hash generator**,
**Base64 converter**, **colour converter**, **QR code** and **media fetch**.

…and the **bulk converter**: point it at a folder, describe what should happen with
stacking rules, check the preview, then write back into the folder or take a ZIP.

…and the **file converter**: images, audio and video. Simple image conversions run on
a canvas instantly; audio and video use a multi-threaded ffmpeg build that downloads
only when something actually needs it.

…**PDF studio**: merge PDFs, reorder, rotate, duplicate or delete pages, then export
as one file or split into several.

…and the **document converter**: Markdown, HTML and plain text in any direction, plus
PDF through your browser's own print engine.

All fifteen tools are built.

## Languages

English (UK) · Português (Portugal) · Deutsch · 日本語 · 한국어 · Français (Canada)

Detected from your browser and overridable; the choice is remembered.

## Development

```sh
npm install
npm run dev      # http://localhost:5173
npm run check    # typecheck
npm run build
node build/index.js   # production, honours PORT
```

See `CLAUDE.md` for architecture and conventions.
