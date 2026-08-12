import type { Dictionary } from './dictionaries/en-gb';
import type { Translated } from './dictionaries/types';
import { DEFAULT_LOCALE, type Locale } from './locales';

export type { Locale };
export * from './locales';

/** Dot-separated keys that resolve to a string leaf, e.g. `'editor.rotateLeft'`. */
export type TranslationKey<T = Dictionary> = {
	[K in keyof T & string]: T[K] extends string ? K : `${K}.${TranslationKey<T[K]>}`;
}[keyof T & string];

/** One dynamic import per locale, so a visitor only ever downloads their own strings. */
const loaders: Record<Locale, () => Promise<{ dict: Translated }>> = {
	'en-gb': () => import('./dictionaries/en-gb'),
	'pt-pt': () => import('./dictionaries/pt-pt'),
	'de-de': () => import('./dictionaries/de-de'),
	'ja-jp': () => import('./dictionaries/ja-jp'),
	'ko-kr': () => import('./dictionaries/ko-kr'),
	'fr-ca': () => import('./dictionaries/fr-ca')
};

export async function loadDictionary(locale: Locale): Promise<Translated> {
	const load = loaders[locale] ?? loaders[DEFAULT_LOCALE];
	const module = await load();
	return module.dict;
}

function resolve(dict: Translated, key: string): string | undefined {
	let node: unknown = dict;
	for (const segment of key.split('.')) {
		if (typeof node !== 'object' || node === null) return undefined;
		node = (node as Record<string, unknown>)[segment];
	}
	return typeof node === 'string' ? node : undefined;
}

export type Translate = (
	key: TranslationKey,
	params?: Record<string, string | number>
) => string;

/**
 * Builds the `t()` used across the app. Missing keys fall back to the key itself
 * so a gap surfaces visibly in the UI rather than rendering as empty space.
 */
export function createTranslator(dict: Translated): Translate {
	return (key, params) => {
		const template = resolve(dict, key);
		if (template === undefined) return key;
		if (!params) return template;

		return template.replace(/\{(\w+)\}/g, (match, name: string) =>
			name in params ? String(params[name]) : match
		);
	};
}

/** Prefixes an app-relative path with the active locale: `('de-de', '/image')` → `/de-de/image`. */
export function localizePath(locale: Locale, path = '/'): string {
	const suffix = path === '/' ? '' : path.startsWith('/') ? path : `/${path}`;
	return `/${locale}${suffix}`;
}
