import type { Handle, HandleServerError } from '@sveltejs/kit';
import { markdownFor, notFoundMarkdown } from '$lib/server/markdown';
import { apiError } from '$lib/server/http';

/**
 * Parse an Accept header and decide whether the client actually wants Markdown.
 * Markdown wins only when its q-value strictly beats HTML's, so a browser
 * sending `text/html,...,*\/*;q=0.8` still gets HTML.
 */
function prefersMarkdown(accept: string | null): boolean {
	if (!accept) return false;

	let markdownQ = -1;
	let htmlQ = -1;

	for (const part of accept.split(',')) {
		const [rawType, ...params] = part.trim().split(';');
		const type = rawType.trim().toLowerCase();
		const qParam = params.map((p) => p.trim()).find((p) => p.startsWith('q='));
		const q = qParam ? Number(qParam.slice(2)) : 1;
		if (Number.isNaN(q)) continue;

		if (type === 'text/markdown' || type === 'text/x-markdown') markdownQ = Math.max(markdownQ, q);
		else if (type === 'text/html' || type === 'application/xhtml+xml') htmlQ = Math.max(htmlQ, q);
	}

	return markdownQ > 0 && markdownQ > htmlQ;
}

/**
 * @param ownUrl true when the Markdown lives at its own path (`<page>.md`),
 * false when it was negotiated at a URL that also serves HTML.
 *
 * Vary: Accept is correct and we always send it, but Cloudflare's shared cache
 * ignores every Vary except Accept-Encoding — so a negotiated Markdown response
 * with a public max-age gets stored under the HTML URL and then served to
 * browsers. Negotiated responses therefore stay out of shared caches entirely;
 * only the distinct `.md` URLs are cacheable.
 */
function markdownResponse(body: string, status = 200, ownUrl = false) {
	return new Response(body, {
		status,
		headers: {
			'Content-Type': 'text/markdown; charset=utf-8',
			Vary: 'Accept, Accept-Encoding',
			'Cache-Control':
				status === 200 && ownUrl
					? 'public, max-age=900, stale-while-revalidate=86400'
					: 'private, no-store',
			'X-Content-Type-Options': 'nosniff',
			'Access-Control-Allow-Origin': '*'
		}
	});
}

export const handle: Handle = async ({ event, resolve }) => {
	// Canonical origin: 301 http → https and www → apex, so crawlers see a
	// single origin instead of four 200-serving variants of every page.
	// Scoped to zero8.dev hosts so local dev (http://localhost) is untouched.
	const host = event.url.hostname;
	const onProdHost = host === 'zero8.dev' || host.endsWith('.zero8.dev');
	if (onProdHost && (event.url.protocol === 'http:' || host === 'www.zero8.dev')) {
		const target = new URL(event.url);
		target.protocol = 'https:';
		if (target.hostname === 'www.zero8.dev') target.hostname = 'zero8.dev';
		return new Response(null, {
			status: 301,
			headers: { Location: target.toString() }
		});
	}

	const path = event.url.pathname;
	if (path !== path.replace(/\*+$/, '')) {
		return new Response(null, {
			status: 301,
			headers: { Location: path.replace(/\*+$/, '') }
		});
	}

	// Markdown representations. `<path>.md` is an explicit request; the same
	// content is served from the canonical URL under Accept negotiation.
	const wantsMarkdown = prefersMarkdown(event.request.headers.get('accept'));
	const isMdUrl = path.endsWith('.md');
	if (isMdUrl || wantsMarkdown) {
		const md = markdownFor(path);
		if (md) return markdownResponse(md, 200, isMdUrl);
		if (isMdUrl) return markdownResponse(notFoundMarkdown(path), 404, true);
	}

	const response = await resolve(event);

	// Agents cannot recover from an HTML error page. Anything under /api that
	// fell through routing (or used a verb we do not serve) answers in JSON.
	// Endpoints that already answered in JSON keep their own richer body.
	const alreadyJson = (response.headers.get('content-type') ?? '').includes('json');
	if (path.startsWith('/api') && response.status >= 400 && !alreadyJson) {
		if (response.status === 404) {
			return apiError('not_found', `No API endpoint at ${path}.`, 'List every endpoint at /api/v1.', {
				requested_path: path
			});
		}
		if (response.status === 405) {
			return apiError('method_not_allowed', `${event.request.method} is not supported on ${path}.`, 'The API is read-only — use GET.', {
				requested_path: path,
				allowed_methods: ['GET', 'HEAD', 'OPTIONS']
			});
		}
	}

	// A 404 an agent can act on: same recovery links, in whichever
	// representation the client asked for.
	if (response.status === 404) {
		if (wantsMarkdown) return markdownResponse(notFoundMarkdown(path), 404);
		response.headers.set('Link', `<${event.url.origin}/sitemap.xml>; rel="index", <${event.url.origin}/llms.txt>; rel="help"`);
	}

	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('X-Frame-Options', 'DENY');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

	// Every negotiable URL declares it, so caches key HTML and Markdown apart.
	const vary = response.headers.get('Vary');
	if (!vary) response.headers.set('Vary', 'Accept, Accept-Encoding');
	else if (!/\baccept\b/i.test(vary)) response.headers.set('Vary', `Accept, ${vary}`);

	return response;
};

/** Never leak a stack trace; agents get the same structured shape as everything else. */
export const handleError: HandleServerError = ({ message }) => ({
	message: 'Something went wrong on zero8.dev. Try /llms.txt or /sitemap.xml to find what you were looking for.',
	code: 'internal_error',
	detail: message
});
