import type { RequestHandler } from '@sveltejs/kit';
import { buildOpenApiDocument } from '$lib/server/openapi';

export const GET: RequestHandler = () =>
	new Response(JSON.stringify(buildOpenApiDocument(), null, 2) + '\n', {
		headers: {
			// The registered OpenAPI media type, with application/json as the base
			// so plain JSON clients still parse it.
			'Content-Type': 'application/vnd.oai.openapi+json;version=3.1; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
