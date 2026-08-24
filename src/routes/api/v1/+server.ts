import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';
import { json, OPTIONS as PREFLIGHT, API_VERSION, OPENAPI_URL, API_DOCS } from '$lib/server/http';

const base = `${siteConfig.url}/api/v1`;

/** Root discovery document — one request tells an agent every endpoint that exists. */
export const GET: RequestHandler = () =>
	json({
		name: 'zero8.dev API',
		version: API_VERSION,
		description:
			'Read-only public API for zero8.dev — the site of Ashutosh Tripathi. Exposes the writing, the projects, the consulting services, and the contact route as JSON. No authentication, no signup, no keys.',
		documentation_url: API_DOCS,
		openapi_url: OPENAPI_URL,
		authentication: {
			required: false,
			scheme: 'none',
			note: 'Every endpoint is public and read-only. Do not send credentials.'
		},
		rate_limit: {
			enforced: false,
			guidance: 'Fair use. Keep sustained traffic under roughly 60 requests per minute.'
		},
		endpoints: [
			{ method: 'GET', path: `${base}`, operation_id: 'getApiIndex', description: 'This discovery document.' },
			{ method: 'GET', path: `${base}/profile`, operation_id: 'getProfile', description: 'Who runs the site, what they do, and how to reach them.' },
			{ method: 'GET', path: `${base}/services`, operation_id: 'listServices', description: 'Consulting areas with best-fit engagements.' },
			{ method: 'GET', path: `${base}/posts`, operation_id: 'listPosts', description: 'All published writing. Filter with ?tag=, page with ?limit= and ?offset=.' },
			{ method: 'GET', path: `${base}/posts/{slug}`, operation_id: 'getPost', description: 'One post, including its full Markdown body.' },
			{ method: 'GET', path: `${base}/projects`, operation_id: 'listProjects', description: 'Projects. Filter with ?status=live|sunset|delivered.' },
			{ method: 'GET', path: `${base}/projects/{id}`, operation_id: 'getProject', description: 'One project by slug id.' },
			{ method: 'GET', path: `${base}/search`, operation_id: 'searchContent', description: 'Full-text search across the writing. Requires ?q=.' }
		],
		errors: {
			shape: '{"error":{"code","status","message","hint","documentation_url","openapi_url"}}',
			codes: ['not_found', 'invalid_request', 'method_not_allowed', 'unsupported_media_type', 'internal_error']
		},
		other_representations: {
			llms_txt: `${siteConfig.url}/llms.txt`,
			markdown: 'Send `Accept: text/markdown` to any page URL, or append `.md` to its path.',
			sitemap: `${siteConfig.url}/sitemap.xml`,
			feed: `${siteConfig.url}/feed.xml`
		}
	});

export const OPTIONS = PREFLIGHT;
