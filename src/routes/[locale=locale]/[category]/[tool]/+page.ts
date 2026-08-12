import { error } from '@sveltejs/kit';
import { getCategory, getTool } from '$lib/tools/registry';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const category = getCategory(params.category);
	if (!category) error(404, `Unknown category: ${params.category}`);

	const tool = getTool(params.tool);
	if (!tool) error(404, `Unknown tool: ${params.tool}`);

	// Guards against a tool being reachable under a category it doesn't belong to,
	// which would otherwise give the same page two URLs.
	if (tool.category !== category.id) {
		error(404, `${tool.id} is not in ${category.id}`);
	}

	return { category, tool };
};
