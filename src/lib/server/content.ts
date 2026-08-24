/**
 * Content access for machine consumers: the JSON API, llms.txt, and the
 * Markdown representations served via Accept negotiation.
 *
 * The blog lives in .svx (markdown + Svelte). For agents we hand back plain
 * markdown: frontmatter and the Svelte component layer are stripped so the
 * body is portable prose rather than a half-parsed template.
 */

import { getAllPosts } from '$lib/data/posts';
import { siteConfig } from '$lib/data/site';

const SOURCES = import.meta.glob('/src/content/blog/*.svx', {
	eager: true,
	query: '?raw',
	import: 'default'
}) as Record<string, string>;

/** Raw markdown body of a post, with frontmatter and Svelte scaffolding removed. */
export function getPostMarkdown(slug: string): string | null {
	const raw = SOURCES[`/src/content/blog/${slug}.svx`];
	if (!raw) return null;
	return raw
		.replace(/^---[\s\S]*?\n---\n/, '') // frontmatter
		.replace(/<script[\s\S]*?<\/script>\s*/g, '') // component imports
		.replace(/<(GhCard|XCard|Legend|Hl)\b[^>]*\/>\s*/g, '') // self-closing embeds
		.replace(/<(GhCard|XCard|Legend|Hl)\b[^>]*>([\s\S]*?)<\/\1>/g, '$2') // wrapping embeds
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

export type PostResource = ReturnType<typeof toPostResource>;

export function toPostResource(post: ReturnType<typeof getAllPosts>[number]) {
	return {
		slug: post.slug,
		title: post.title,
		description: post.description,
		url: `${siteConfig.url}/blog/${post.slug}`,
		markdown_url: `${siteConfig.url}/blog/${post.slug}.md`,
		api_url: `${siteConfig.url}/api/v1/posts/${post.slug}`,
		published_at: post.date,
		updated_at: post.updated ?? post.date,
		reading_time: post.readTime,
		tags: post.tags,
		featured: post.featured
	};
}

export function listPostResources() {
	return getAllPosts().map(toPostResource);
}

export function findPost(slug: string) {
	return getAllPosts().find((p) => p.slug === slug) ?? null;
}

/** Naive relevance scoring over title, description, and tags. Good enough for 13 posts. */
export function searchPosts(query: string) {
	const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
	if (terms.length === 0) return [];

	return getAllPosts()
		.map((post) => {
			const haystack = {
				title: post.title.toLowerCase(),
				description: post.description.toLowerCase(),
				tags: post.tags.map((t) => t.toLowerCase()).join(' '),
				body: (getPostMarkdown(post.slug) ?? '').toLowerCase()
			};
			let score = 0;
			for (const term of terms) {
				if (haystack.title.includes(term)) score += 10;
				if (haystack.tags.includes(term)) score += 6;
				if (haystack.description.includes(term)) score += 4;
				if (haystack.body.includes(term)) score += 1;
			}
			return { post, score };
		})
		.filter((r) => r.score > 0)
		.sort((a, b) => b.score - a.score || +new Date(b.post.date) - +new Date(a.post.date))
		.map((r) => ({ ...toPostResource(r.post), relevance: r.score }));
}

/** URL-safe id for a project, derived from its name. */
export const projectId = (name: string) =>
	name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
