/**
 * Copies the ffmpeg.wasm core into `static/ffmpeg/`.
 *
 * The core has to be served from our own origin: the file-converter route sets
 * `Cross-Origin-Embedder-Policy: require-corp`, which blocks any cross-origin
 * subresource that does not opt in — so loading it from a CDN would fail.
 *
 * The files are ~33MB and are not committed; this runs on install and before build.
 */

import { copyFile, mkdir, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, 'node_modules', '@ffmpeg', 'core-mt', 'dist', 'esm');
const to = join(root, 'static', 'ffmpeg');

const FILES = ['ffmpeg-core.js', 'ffmpeg-core.wasm', 'ffmpeg-core.worker.js'];

try {
	await stat(from);
} catch {
	console.warn('[ffmpeg] @ffmpeg/core-mt is not installed; skipping copy.');
	process.exit(0);
}

await mkdir(to, { recursive: true });

for (const name of FILES) {
	await copyFile(join(from, name), join(to, name));
	const { size } = await stat(join(to, name));
	console.log(`[ffmpeg] ${name} (${(size / 1024 / 1024).toFixed(1)} MB)`);
}

/*
 * The library's own worker cannot be used directly:
 *
 *  - importing it as `@ffmpeg/ffmpeg/dist/esm/worker.js` fails, because the package's
 *    `exports` map does not expose that path;
 *  - letting the library resolve it itself breaks in dev, because Vite injects its
 *    HMR client into the script and that client touches `document`, which a worker
 *    does not have.
 *
 * So it is bundled once into a self-contained module and served from `static/`,
 * where nothing transforms it. `convert.ts` points `classWorkerURL` at the result.
 */
const workerOut = join(to, 'ffmpeg.worker.js');

// Paths stay relative to the project root: the bundler resolves the entry against
// its own root, and absolute paths do not survive that.
await build({
	root,
	configFile: false,
	logLevel: 'warn',
	build: {
		lib: {
			entry: 'node_modules/@ffmpeg/ffmpeg/dist/esm/worker.js',
			formats: ['es'],
			fileName: () => 'ffmpeg.worker.js'
		},
		outDir: 'static/ffmpeg',
		emptyOutDir: false,
		minify: true,
		target: 'es2022'
	}
});

const { size } = await stat(workerOut);
console.log(`[ffmpeg] ffmpeg.worker.js (${(size / 1024).toFixed(1)} kB, bundled)`);

// Vite writes a manifest-ish stub alongside lib builds; nothing needs it in static/.
await rm(join(to, '.vite'), { recursive: true, force: true });
