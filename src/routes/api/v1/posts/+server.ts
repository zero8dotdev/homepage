import type { RequestHandler } from '@sveltejs/kit';
import { getAllTags } from '$lib/data/posts';
import { listPostResources } from '$lib/server/content';
import { json, apiError, intParam, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** All published writing, newest first. Filterable by tag, pageable. */
export const GET: RequestHandler = ({ url }) => {
	const limit = intParam(url, 'limit', 50, 1, 100);
	if (limit instanceof Response) return limit;
	const offset = intParam(url, 'offset', 0, 0, 10_000);
	if (offset instanceof Response) return offset;

	const tag = url.searchParams.get('tag');
	let posts = listPostResources();

	if (tag) {
		const known = getAllTags().map((t) => t.tag);
		if (!known.includes(tag)) {
			return apiError(
				'invalid_request',
				`Unknown tag "${tag}".`,
				'Retry with one of the known tags, or omit ?tag= to list every post.',
				{ parameter: 'tag', received: tag, known_tags: known }
			);
		}
		posts = posts.filter((p) => p.tags.includes(tag));
	}

	return json({
		object: 'list',
		total: posts.length,
		limit,
		offset,
		has_more: offset + limit < posts.length,
		filters: { tag: tag ?? null },
		data: posts.slice(offset, offset + limit)
	});
};

export const OPTIONS = PREFLIGHT;
