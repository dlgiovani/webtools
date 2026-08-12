import type { Locale } from '$lib/i18n/locales';
import type { Theme } from '$lib/theme';

declare global {
	namespace App {
		interface Locals {
			locale: Locale;
			theme: Theme;
		}
	}
}

export {};

declare module '*?worker&url' {
	const url: string;
	export default url;
}
