import type { RequestHandler } from '@sveltejs/kit';
import { getAllPosts } from '$lib/data/posts';
import { getPostMarkdown } from '$lib/server/content';
import { siteConfig } from '$lib/data/site';
import { markdownFor, agentInstructions } from '$lib/server/markdown';

const U = siteConfig.url;

/**
 * The whole site in one response: guidance, every page, every post body.
 * For agents that would rather pay one round trip than twenty.
 */
export const GET: RequestHandler = async ({ fetch }) => {
	const guide = await fetch('/llms.txt').then((r) => r.text());
	const posts = getAllPosts();

	const pages = ['/about', '/contact', '/work', '/developers', '/privacy', '/legal']
		.map((p) => markdownFor(p))
		.filter(Boolean)
		.join('\n\n---\n\n');

	const bodies = posts
		.map((p) =>
			[
				`## ${p.title}`,
				'',
				`URL: ${U}/blog/${p.slug}`,
				`Published: ${p.date}${p.updated ? ` · Updated: ${p.updated}` : ''} · ${p.readTime}`,
				p.tags.length ? `Tags: ${p.tags.join(', ')}` : '',
				'',
				p.description,
				'',
				getPostMarkdown(p.slug) ?? ''
			]
				.filter(Boolean)
				.join('\n')
		)
		.join('\n\n---\n\n');

	const body = [
		guide.trim(),
		'',
		'---',
		'',
		agentInstructions().trim(),
		'',
		'---',
		'',
		'# Pages (full text)',
		'',
		pages,
		'',
		'---',
		'',
		'# Writing (full text)',
		'',
		bodies,
		''
	].join('\n');

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
};
