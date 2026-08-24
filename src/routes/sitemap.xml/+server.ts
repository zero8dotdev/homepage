import type { RequestHandler } from '@sveltejs/kit';
import { getAllPosts } from '$lib/data/posts';
import { siteConfig } from '$lib/data/site';

// Honest lastmod only: posts report their real publish/update date, static
// pages report the date they last materially changed. No changefreq/priority
// (Google ignores both), no tag pages (thin archives — linked for navigation,
// not advertised for indexing). A sitemap that claims everything changed
// "today" teaches Google to distrust all of its freshness signals.
export const GET: RequestHandler = () => {
	const posts = getAllPosts();

	const staticPages = [
		{ loc: `${siteConfig.url}/`, lastmod: '2026-08-24' },
		{ loc: `${siteConfig.url}/about`, lastmod: '2026-08-24' },
		{ loc: `${siteConfig.url}/contact`, lastmod: '2026-08-24' },
		{ loc: `${siteConfig.url}/developers`, lastmod: '2026-08-24' },
		{ loc: `${siteConfig.url}/work`, lastmod: '2026-06-16' },
		{ loc: `${siteConfig.url}/blog`, lastmod: posts[0]?.date ?? '2026-08-21' },
		{ loc: `${siteConfig.url}/privacy`, lastmod: '2026-08-24' },
		{ loc: `${siteConfig.url}/legal`, lastmod: '2026-06-16' }
	];

	const postPages = posts.map((post) => ({
		loc: `${siteConfig.url}/blog/${post.slug}`,
		lastmod: post.updated ?? post.date
	}));

	const urls = [...staticPages, ...postPages]
		.map(
			({ loc, lastmod }) => `  <url>
    <loc>${loc}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`
		)
		.join('\n');

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml',
			'Cache-Control': 'max-age=3600'
		}
	});
};
