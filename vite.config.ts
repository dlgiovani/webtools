import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	optimizeDeps: {
		// @ffmpeg/ffmpeg spawns its worker with `new URL('./worker.js', import.meta.url)`.
		// Pre-bundling rewrites that to `.vite/deps/worker.js`, which does not exist, so
		// the worker never starts and `load()` waits forever with no error. Serving the
		// package unbundled keeps the URL resolving next to the real file.
		exclude: ['@ffmpeg/ffmpeg', '@ffmpeg/util']
	},
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Self-hosted on Oracle Cloud. adapter-node is what lets us set the
			// per-route isolation headers that ffmpeg.wasm's threaded build needs.
			adapter: adapter()
		})
	]
});
