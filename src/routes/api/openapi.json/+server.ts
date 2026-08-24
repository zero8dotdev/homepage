import type { RequestHandler } from '@sveltejs/kit';
import { buildOpenApiDocument } from '$lib/server/openapi';

/** Alias of /openapi.json — agents look for the spec under /api too. */
export const GET: RequestHandler = () =>
	new Response(JSON.stringify(buildOpenApiDocument(), null, 2) + '\n', {
		headers: {
			'Content-Type': 'application/vnd.oai.openapi+json;version=3.1; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
