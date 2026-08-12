import { createTranslator, loadDictionary, type Locale } from '$lib/i18n';
import type { LayoutLoad } from './$types';

/** Runs on the server for the first paint and in the browser on later navigations. */
export const load: LayoutLoad = async ({ params }) => {
	const locale = params.locale as Locale;
	const dict = await loadDictionary(locale);

	return { locale, t: createTranslator(dict) };
};
