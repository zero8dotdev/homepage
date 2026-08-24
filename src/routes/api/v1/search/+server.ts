import type { RequestHandler } from '@sveltejs/kit';
import { searchPosts } from '$lib/server/content';
import { json, apiError, intParam, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** Full-text search across the writing. `q` is required — an empty search is a client bug, not an empty list. */
export const GET: RequestHandler = ({ url }) => {
	const q = (url.searchParams.get('q') ?? '').trim();

	if (!q) {
		return apiError(
			'invalid_request',
			'Query parameter "q" is required.',
			'Retry as /api/v1/search?q=agent+harness. Use /api/v1/posts to list everything instead.',
			{ parameter: 'q' }
		);
	}
	if (q.length > 200) {
		return apiError('invalid_request', 'Query parameter "q" must be 200 characters or fewer.', 'Shorten the query and retry.', {
			parameter: 'q',
			received_length: q.length
		});
	}

	const limit = intParam(url, 'limit', 20, 1, 100);
	if (limit instanceof Response) return limit;

	const results = searchPosts(q);
	return json({ object: 'list', query: q, total: results.length, limit, data: results.slice(0, limit) });
};

export const OPTIONS = PREFLIGHT;
