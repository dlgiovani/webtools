import type { ParamMatcher } from '@sveltejs/kit';
import { isLocale } from '$lib/i18n/locales';

/** Keeps `[locale=locale]` from swallowing paths like `/images` that are not locales. */
export const match: ParamMatcher = (param) => isLocale(param);
