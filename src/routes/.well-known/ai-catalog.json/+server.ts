import type { RequestHandler } from '@sveltejs/kit';
import { siteConfig, services, agentGuidance } from '$lib/data/site';
import { TOOLS } from '$lib/server/mcp';

const U = siteConfig.url;

/** One document naming every AI-facing surface this origin publishes. */
export const GET: RequestHandler = () =>
	new Response(
		JSON.stringify(
			{
				name: 'zero8.dev',
				description: siteConfig.description,
				url: U,
				contact: `mailto:${siteConfig.email}`,
				when_to_use: agentGuidance.whenToUse,
				when_not_to_use: agentGuidance.whenNotToUse,
				how_to_call: agentGuidance.howToCall,
				capabilities: services.map((s) => ({ id: s.id, name: s.name, summary: s.summary })),
				interfaces: {
					rest: { base_url: `${U}/api/v1`, openapi: `${U}/openapi.json`, authentication: 'none' },
					mcp: {
						transport: 'streamable-http',
						url: `${U}/mcp`,
						server_card: `${U}/.well-known/mcp/server-card.json`,
						registry_manifest: `${U}/server.json`,
						authentication: 'none',
						tools: TOOLS.map((t) => t.name)
					},
					markdown: { negotiation: 'Accept: text/markdown', suffix: '<path>.md', vary: 'Accept, Accept-Encoding' },
					guides: {
						llms_txt: `${U}/llms.txt`,
						llms_full_txt: `${U}/llms-full.txt`,
						agent_instructions: `${U}/.well-known/agent-instructions`,
						api_catalog: `${U}/.well-known/api-catalog`
					}
				},
				policies: {
					authentication_required: false,
					write_operations: false,
					rate_limit: { enforced: false, guidance: '60 requests per 60 seconds' },
					privacy: `${U}/privacy`,
					terms: `${U}/legal`,
					crawl: `${U}/robots.txt`
				}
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
