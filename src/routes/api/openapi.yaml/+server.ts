import type { RequestHandler } from '@sveltejs/kit';
import { buildOpenApiDocument } from '$lib/server/openapi';
import { toYaml } from '$lib/server/yaml';

/** Alias of /openapi.yaml — agents look for the spec under /api too. */
export const GET: RequestHandler = () =>
	new Response(toYaml(buildOpenApiDocument()) + '\n', {
		headers: {
			'Content-Type': 'application/vnd.oai.openapi;version=3.1; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
