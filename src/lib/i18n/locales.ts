/** The six shipped locales. URL segments are the lowercased tag (e.g. `/pt-pt/image`). */
export const LOCALES = ['en-gb', 'pt-pt', 'de-de', 'ja-jp', 'ko-kr', 'fr-ca'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en-gb';

/** BCP-47 tag used for `<html lang>`, `Intl` formatters and `hreflang`. */
export const BCP47: Record<Locale, string> = {
	'en-gb': 'en-GB',
	'pt-pt': 'pt-PT',
	'de-de': 'de-DE',
	'ja-jp': 'ja-JP',
	'ko-kr': 'ko-KR',
	'fr-ca': 'fr-CA'
};

/** Endonyms — a language picker should always name a language in that language. */
export const ENDONYM: Record<Locale, string> = {
	'en-gb': 'English (UK)',
	'pt-pt': 'Português (Portugal)',
	'de-de': 'Deutsch',
	'ja-jp': '日本語',
	'ko-kr': '한국어',
	'fr-ca': 'Français (Canada)'
};

export const LOCALE_COOKIE = 'webtools_locale';

export function isLocale(value: unknown): value is Locale {
	return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * Resolve a locale from an `Accept-Language` header.
 * Matches exact tags first, then falls back to the language subtag so a browser
 * asking for `de-AT` or `pt-BR` still lands on the closest shipped locale.
 */
export function matchAcceptLanguage(header: string | null): Locale | null {
	if (!header) return null;

	const ranked = header
		.split(',')
		.map((part) => {
			const [tag, ...params] = part.trim().split(';');
			const q = params.find((p) => p.trim().startsWith('q='));
			return { tag: tag.trim().toLowerCase(), q: q ? Number(q.split('=')[1]) || 0 : 1 };
		})
		.filter((entry) => entry.tag && entry.q > 0)
		.sort((a, b) => b.q - a.q);

	for (const { tag } of ranked) {
		if (isLocale(tag)) return tag;

		const base = tag.split('-')[0];
		const byLanguage = LOCALES.find((locale) => locale.split('-')[0] === base);
		if (byLanguage) return byLanguage;
	}

	return null;
}
