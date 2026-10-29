import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getAllPosts, getAllTags } from '$lib/data/posts';

export const load: PageServerLoad = () => {
	// Internal QA surface — only served by the dev server (pnpm dev).
	// In the production build this route 404s.
	if (!dev) error(404, 'Not found');

	return {
		posts: getAllPosts().map((p) => ({ slug: p.slug, title: p.title })),
		tags: getAllTags()
	};
};
