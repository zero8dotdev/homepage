import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig } from '$lib/data/site';
import { SERVER_INFO } from '$lib/server/mcp';

/** MCP Registry manifest, so registries and clients can install this server. */
export const GET: RequestHandler = () =>
	new Response(
		JSON.stringify(
			{
				$schema: 'https://static.modelcontextprotocol.io/schemas/2025-09-29/server.schema.json',
				name: 'dev.zero8/zero8-dev',
				description:
					'Read-only MCP access to zero8.dev — the profile, projects, consulting services, and writing of Ashutosh Tripathi (zero8). No authentication.',
				version: SERVER_INFO.version,
				websiteUrl: siteConfig.url,
				repository: { url: 'https://github.com/zero8dotdev', source: 'github' },
				remotes: [{ type: 'streamable-http', url: `${siteConfig.url}/mcp` }]
			},
			null,
			2
		) + '\n',
		{
			headers: {
				'Content-Type': 'application/json; charset=utf-8',
				'Cache-Control': 'public, max-age=3600',
				'Access-Control-Allow-Origin': '*'
			}
		}
	);
