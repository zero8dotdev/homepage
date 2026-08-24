import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';

const U = siteConfig.url;

/**
 * RFC 9727 API catalog: a linkset pointing at every machine-readable surface,
 * so a client that knows only the origin can find the API without guessing.
 */
export const GET: RequestHandler = () => {
	const catalog = {
		linkset: [
			{
				anchor: `${U}/api/v1`,
				'service-desc': [
					{ href: `${U}/openapi.json`, type: 'application/vnd.oai.openapi+json;version=3.1', title: 'zero8.dev API — OpenAPI 3.1 (JSON)' },
					{ href: `${U}/openapi.yaml`, type: 'application/vnd.oai.openapi;version=3.1', title: 'zero8.dev API — OpenAPI 3.1 (YAML)' }
				],
				'service-doc': [
					{ href: `${U}/developers`, type: 'text/html', title: 'zero8.dev developer portal' },
					{ href: `${U}/developers.md`, type: 'text/markdown', title: 'zero8.dev developer portal (Markdown)' }
				],
				'service-meta': [
					{ href: `${U}/llms.txt`, type: 'text/plain', title: 'zero8.dev site guide for agents' },
					{ href: `${U}/.well-known/agent-instructions`, type: 'text/markdown', title: 'zero8.dev agent instructions' }
				],
				status: [{ href: `${U}/api/v1`, type: 'application/json', title: 'API discovery document' }],
				'service-mcp': [
					{ href: `${U}/mcp`, type: 'application/json', title: 'zero8.dev MCP server (Streamable HTTP)' },
					{ href: `${U}/.well-known/mcp/server-card.json`, type: 'application/json', title: 'zero8.dev MCP server card' },
					{ href: `${U}/server.json`, type: 'application/json', title: 'zero8.dev MCP registry manifest' }
				],
				terms: [{ href: `${U}/legal`, type: 'text/html', title: 'Terms and contracting entity' }],
				privacy: [{ href: `${U}/privacy`, type: 'text/html', title: 'Privacy policy' }],
				author: [{ href: `mailto:${siteConfig.email}`, title: 'Ashutosh Tripathi' }]
			}
		]
	};

	return new Response(JSON.stringify(catalog, null, 2) + '\n', {
		headers: {
			'Content-Type': 'application/linkset+json',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
};
