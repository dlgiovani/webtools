import type { TranslationKey } from '$lib/i18n';

export const CATEGORY_IDS = ['images', 'media', 'documents', 'data', 'utilities'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export type Accent =
	| 'cobalt'
	| 'teal'
	| 'green'
	| 'orange'
	| 'crimson'
	| 'violet'
	| 'magenta'
	| 'amber';

/** `ready` tools are built; `planned` ones render their description and an honest placeholder. */
export type ToolStatus = 'ready' | 'planned';

export interface Category {
	id: CategoryId;
	accent: Accent;
	/** Wide tiles lead a row; the Metro grid reads better with one per category. */
	icon: IconName;
}

export type IconName =
	| 'image'
	| 'convert'
	| 'stack'
	| 'wave'
	| 'document'
	| 'text'
	| 'table'
	| 'calculator'
	| 'download'
	| 'hash'
	| 'code'
	| 'grid'
	| 'palette'
	| 'diff'
	| 'tag';

export interface Tool {
	id: string;
	category: CategoryId;
	accent: Accent;
	status: ToolStatus;
	icon: IconName;
}

export const CATEGORIES: readonly Category[] = [
	{ id: 'images', accent: 'cobalt', icon: 'image' },
	{ id: 'media', accent: 'violet', icon: 'wave' },
	{ id: 'documents', accent: 'crimson', icon: 'document' },
	{ id: 'data', accent: 'teal', icon: 'table' },
	{ id: 'utilities', accent: 'orange', icon: 'grid' }
];

export const TOOLS: readonly Tool[] = [
	{ id: 'image-editor', category: 'images', accent: 'cobalt', status: 'ready', icon: 'image' },
	{ id: 'exif-viewer', category: 'images', accent: 'teal', status: 'ready', icon: 'tag' },
	{ id: 'qr-code', category: 'images', accent: 'green', status: 'ready', icon: 'grid' },

	{ id: 'file-converter', category: 'media', accent: 'violet', status: 'ready', icon: 'convert' },
	{ id: 'bulk-converter', category: 'media', accent: 'magenta', status: 'ready', icon: 'stack' },
	{ id: 'audio-editor', category: 'media', accent: 'cobalt', status: 'ready', icon: 'wave' },
	{ id: 'media-fetch', category: 'media', accent: 'amber', status: 'ready', icon: 'download' },

	{ id: 'pdf-studio', category: 'documents', accent: 'crimson', status: 'ready', icon: 'document' },
	{
		id: 'document-converter',
		category: 'documents',
		accent: 'orange',
		status: 'ready',
		icon: 'text'
	},

	{ id: 'data-converter', category: 'data', accent: 'teal', status: 'ready', icon: 'table' },
	{ id: 'text-diff', category: 'data', accent: 'green', status: 'ready', icon: 'diff' },

	{ id: 'calculator', category: 'utilities', accent: 'orange', status: 'ready', icon: 'calculator' },
	{ id: 'hash-generator', category: 'utilities', accent: 'violet', status: 'ready', icon: 'hash' },
	{
		id: 'base64-converter',
		category: 'utilities',
		accent: 'cobalt',
		status: 'ready',
		icon: 'code'
	},
	{
		id: 'colour-converter',
		category: 'utilities',
		accent: 'magenta',
		status: 'ready',
		icon: 'palette'
	}
];

export function getTool(id: string): Tool | undefined {
	return TOOLS.find((tool) => tool.id === id);
}

export function getCategory(id: string): Category | undefined {
	return CATEGORIES.find((category) => category.id === id);
}

export function toolsInCategory(id: CategoryId): Tool[] {
	return TOOLS.filter((tool) => tool.category === id);
}

/* The cast is safe by construction: every id in TOOLS/CATEGORIES has a matching
   dictionary entry, and `svelte-check` catches a drift in either direction. */
export const toolKey = {
	name: (id: string) => `tools.${id}.name` as TranslationKey,
	description: (id: string) => `tools.${id}.description` as TranslationKey,
	exampleInput: (id: string) => `tools.${id}.exampleInput` as TranslationKey,
	exampleOutput: (id: string) => `tools.${id}.exampleOutput` as TranslationKey
};

export const categoryKey = {
	name: (id: string) => `categories.${id}.name` as TranslationKey,
	description: (id: string) => `categories.${id}.description` as TranslationKey
};
