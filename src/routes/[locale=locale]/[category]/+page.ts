import { error } from '@sveltejs/kit';
import { getCategory, toolsInCategory } from '$lib/tools/registry';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const category = getCategory(params.category);
	if (!category) error(404, `Unknown category: ${params.category}`);

	return { category, tools: toolsInCategory(category.id) };
};
