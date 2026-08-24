import type { RequestHandler } from '@sveltejs/kit';
import { findPost, getPostMarkdown, toPostResource, listPostResources } from '$lib/server/content';
import { json, apiError, OPTIONS as PREFLIGHT } from '$lib/server/http';

/** One post with its full Markdown body — enough for an agent to answer from without a second fetch. */
export const GET: RequestHandler = ({ params }) => {
	const slug = params.slug!;
	const post = findPost(slug);

	if (!post) {
		return apiError('not_found', `No post with slug "${slug}".`, 'List valid slugs at /api/v1/posts.', {
			requested_slug: slug,
			available_slugs: listPostResources().map((p) => p.slug)
		});
	}

	return json({ ...toPostResource(post), content_markdown: getPostMarkdown(slug) }, { maxAge: 3600 });
};

export const OPTIONS = PREFLIGHT;
