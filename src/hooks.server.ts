import { redirect, type Handle } from '@sveltejs/kit';
import {
	DEFAULT_LOCALE,
	LOCALE_COOKIE,
	isLocale,
	matchAcceptLanguage,
	BCP47,
	type Locale
} from '$lib/i18n/locales';
import { THEME_COOKIE, isTheme, type Theme } from '$lib/theme';

/**
 * Tools whose pages opt into cross-origin isolation. Keep this list as short as it
 * can be: an isolated page cannot load third-party ads, embeds or analytics.
 */
const ISOLATED_ROUTES = ['/file-converter', '/bulk-converter'];

/** A stored preference always beats the browser's header — that is what "stored" means. */
function resolveLocale(event: Parameters<Handle>[0]['event']): Locale {
	const stored = event.cookies.get(LOCALE_COOKIE);
	if (isLocale(stored)) return stored;

	return matchAcceptLanguage(event.request.headers.get('accept-language')) ?? DEFAULT_LOCALE;
}

export const handle: Handle = async ({ event, resolve }) => {
	const { pathname, search } = event.url;
	const [, first] = pathname.split('/');

	const stored = event.cookies.get(THEME_COOKIE);
	const theme: Theme = isTheme(stored) ? stored : 'system';

	if (isLocale(first)) {
		event.locals.locale = first;
	} else {
		const preferred = resolveLocale(event);

		// Anything that isn't already locale-prefixed and isn't a file gets sent to the
		// visitor's locale, so `/images/image-editor` still resolves for a shared link.
		const looksLikeAsset = pathname.includes('.') || pathname.startsWith('/_app');
		if (!looksLikeAsset) {
			const rest = pathname === '/' ? '' : pathname;
			redirect(307, `/${preferred}${rest}${search}`);
		}

		event.locals.locale = preferred;
	}

	event.locals.theme = theme;

	const response = await resolve(event, {
		transformPageChunk: ({ html }) =>
			html.replace('%lang%', BCP47[event.locals.locale]).replace('%theme%', theme)
	});

	// Cross-origin isolation is scoped to the tools that need it, never site-wide.
	// It is what re-enables SharedArrayBuffer for ffmpeg.wasm's threaded build, but it
	// also blocks third-party scripts, iframes and ad networks — so every other page
	// stays outside it and remains free to carry them.
	if (ISOLATED_ROUTES.some((route) => pathname.endsWith(route))) {
		response.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
		response.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
	}

	return response;
};
