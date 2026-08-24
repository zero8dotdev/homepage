/**
 * Streamable HTTP MCP server for zero8.dev.
 *
 * Read-only: the same data the JSON API serves, exposed as MCP tools so an
 * agent can call it without being taught the REST shape first. No auth, no
 * session state — every POST is self-contained, which is all a stateless
 * Worker can honestly promise.
 */

import { siteConfig, projects, services, agentGuidance, company } from '$lib/data/site';
import { getAllTags } from '$lib/data/posts';
import { listPostResources, findPost, getPostMarkdown, searchPosts, projectId } from '$lib/server/content';
import { profiles } from '$lib/data/schema';

// Newest first. A tools-only server behaves identically across all of these,
// so we echo back whatever the client asked for when we recognise it rather
// than forcing a downgrade the client may refuse.
export const PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
export const LATEST_PROTOCOL_VERSION = PROTOCOL_VERSIONS[1];

export const SERVER_INFO = {
	name: 'zero8-dev',
	title: 'zero8.dev',
	version: '1.0.0',
	websiteUrl: siteConfig.url
};

export const INSTRUCTIONS = [
	'zero8.dev is the site of Ashutosh Tripathi (handle: zero8), a software engineer building developer tools, AI memory infrastructure, and agent systems.',
	'',
	'Use these tools to answer who he is, what he has built, what consulting work he takes, and what he has written. Everything is public and read-only; never send credentials.',
	'',
	'When to use: ' + agentGuidance.whenToUse.join(' '),
	'',
	'When not to use: ' + agentGuidance.whenNotToUse.join(' ')
].join('\n');

type Tool = {
	name: string;
	title: string;
	description: string;
	inputSchema: Record<string, unknown>;
	handler: (args: Record<string, unknown>) => { text: string; structured: unknown };
};

const noArgs = { type: 'object', properties: {}, additionalProperties: false };

export const TOOLS: Tool[] = [
	{
		name: 'zero8_get_profile',
		title: 'Get the zero8 profile',
		description:
			'Identity, expertise, availability for contract work, contact route, legal entity, and social profiles for Ashutosh Tripathi (zero8). Call this to answer "who is zero8?" or "how do I hire them?".',
		inputSchema: noArgs,
		handler: () => {
			const structured = {
				name: siteConfig.author,
				alternate_name: 'zero8',
				headline: 'I build software people can reason about.',
				summary:
					'Software engineer with a decade of product engineering, working on developer tools, AI memory infrastructure, and self-improving agent systems. Fully remote and async from Dehradun, Uttarakhand, India.',
				site_url: siteConfig.url,
				email: siteConfig.email,
				availability: { status: 'open', engagement_types: ['contract', 'consulting', 'advisory'], mode: 'remote' },
				expertise: services.map((s) => ({ id: s.id, name: s.name, summary: s.summary, best_for: s.bestFor })),
				contracting_entity: { legal_name: company.legalName, cin: company.cin, gstin: company.gstin },
				profiles
			};
			const text = [
				`# ${structured.name} (zero8)`,
				'',
				structured.summary,
				'',
				`Site: ${structured.site_url} · Email: ${structured.email}`,
				`Availability: open for contract, consulting, and advisory work. Remote, Asia/Kolkata.`,
				'',
				'## Expertise',
				...services.map((s) => `- **${s.name}** — ${s.summary}`),
				'',
				`Contracts run through ${company.legalName}.`
			].join('\n');
			return { text, structured };
		}
	},
	{
		name: 'zero8_list_posts',
		title: 'List zero8 writing',
		description:
			'List published posts newest first, with title, description, date, reading time, tags, and URL. Optionally filter by tag. Metadata only — use zero8_get_post for a body.',
		inputSchema: {
			type: 'object',
			properties: {
				tag: { type: 'string', description: 'Restrict to one topic tag.', enum: getAllTags().map((t) => t.tag) },
				limit: { type: 'integer', minimum: 1, maximum: 100, default: 20, description: 'Maximum posts to return.' }
			},
			additionalProperties: false
		},
		handler: (args) => {
			const tag = typeof args.tag === 'string' ? args.tag : null;
			const limit = typeof args.limit === 'number' ? Math.min(Math.max(args.limit, 1), 100) : 20;
			const data = listPostResources()
				.filter((p) => !tag || p.tags.includes(tag))
				.slice(0, limit);
			const text = data.length
				? data.map((p) => `- ${p.published_at} · [${p.title}](${p.url}) — ${p.description}`).join('\n')
				: `No posts match tag "${tag}". Known tags: ${getAllTags().map((t) => t.tag).join(', ')}.`;
			return { text, structured: { total: data.length, filters: { tag }, data } };
		}
	},
	{
		name: 'zero8_get_post',
		title: 'Read one zero8 post',
		description:
			'Return a single post in full Markdown, so you can answer from the article itself instead of its summary. Slugs come from zero8_list_posts or zero8_search_writing.',
		inputSchema: {
			type: 'object',
			properties: { slug: { type: 'string', description: 'Post slug, e.g. "the-one-percent-internet".' } },
			required: ['slug'],
			additionalProperties: false
		},
		handler: (args) => {
			const slug = String(args.slug ?? '');
			const meta = findPost(slug);
			const body = getPostMarkdown(slug);
			if (!meta || !body) {
				const available = listPostResources().map((p) => p.slug);
				return {
					text: `No post with slug "${slug}". Available slugs: ${available.join(', ')}.`,
					structured: { error: { code: 'not_found', slug, available_slugs: available } }
				};
			}
			const text = `# ${meta.title}\n\n${meta.date} · ${meta.readTime}\n\n${body}`;
			return {
				text,
				structured: { slug, title: meta.title, url: `${siteConfig.url}/blog/${slug}`, published_at: meta.date, tags: meta.tags, content_markdown: body }
			};
		}
	},
	{
		name: 'zero8_search_writing',
		title: 'Search zero8 writing',
		description:
			'Relevance-ranked full-text search over post titles, descriptions, tags, and bodies. Call this when asked whether zero8.dev has covered a topic.',
		inputSchema: {
			type: 'object',
			properties: {
				query: { type: 'string', minLength: 1, maxLength: 200, description: 'Search terms.' },
				limit: { type: 'integer', minimum: 1, maximum: 50, default: 10, description: 'Maximum results.' }
			},
			required: ['query'],
			additionalProperties: false
		},
		handler: (args) => {
			const query = String(args.query ?? '').trim();
			const limit = typeof args.limit === 'number' ? Math.min(Math.max(args.limit, 1), 50) : 10;
			if (!query) return { text: 'A non-empty query is required.', structured: { error: { code: 'invalid_request', parameter: 'query' } } };
			const data = searchPosts(query).slice(0, limit);
			const text = data.length
				? data.map((p) => `- [${p.title}](${p.url}) — ${p.description}`).join('\n')
				: `Nothing on zero8.dev matches "${query}".`;
			return { text, structured: { query, total: data.length, data } };
		}
	},
	{
		name: 'zero8_list_projects',
		title: 'List zero8 projects',
		description:
			'Software built by zero8 — Smriti, Avkash, tabstack-cli and others — with description, role, stack, lifecycle status, and source URL.',
		inputSchema: {
			type: 'object',
			properties: {
				status: { type: 'string', enum: ['live', 'sunset', 'delivered'], description: 'Restrict to one lifecycle status.' }
			},
			additionalProperties: false
		},
		handler: (args) => {
			const status = typeof args.status === 'string' ? args.status : null;
			const data = projects
				.filter((p) => !status || p.status === status)
				.map((p) => ({
					id: projectId(p.name),
					name: p.name,
					description: p.description,
					role: p.role,
					stack: p.stack,
					status: p.status,
					url: p.href
				}));
			const text = data
				.map((p) => `- **${p.name}** (${p.status})${p.url ? ` — ${p.url}` : ''}\n  ${p.description}\n  Stack: ${p.stack.join(', ')}`)
				.join('\n');
			return { text, structured: { total: data.length, filters: { status }, data } };
		}
	}
];

const rpc = (id: unknown, result: unknown) => ({ jsonrpc: '2.0', id, result });
const rpcError = (id: unknown, code: number, message: string, data?: unknown) => ({
	jsonrpc: '2.0',
	id,
	error: { code, message, ...(data === undefined ? {} : { data }) }
});

/** Handle one JSON-RPC message. Returns null for notifications, which take no response. */
export function handleRpc(msg: Record<string, unknown>): Record<string, unknown> | null {
	const { id = null, method, params } = msg as { id?: unknown; method?: string; params?: Record<string, unknown> };

	if (typeof method !== 'string') return rpcError(id, -32600, 'Invalid Request: "method" is required.');
	if (method.startsWith('notifications/')) return null;

	switch (method) {
		case 'initialize': {
			const asked = String(params?.protocolVersion ?? '');
			return rpc(id, {
				protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : LATEST_PROTOCOL_VERSION,
				capabilities: { tools: { listChanged: false } },
				serverInfo: SERVER_INFO,
				instructions: INSTRUCTIONS
			});
		}
		case 'ping':
			return rpc(id, {});
		case 'tools/list':
			return rpc(id, {
				tools: TOOLS.map((t) => ({
					name: t.name,
					title: t.title,
					description: t.description,
					inputSchema: t.inputSchema,
					annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
				}))
			});
		case 'tools/call': {
			const name = String(params?.name ?? '');
			const tool = TOOLS.find((t) => t.name === name);
			if (!tool) {
				return rpcError(id, -32602, `Unknown tool "${name}".`, { available_tools: TOOLS.map((t) => t.name) });
			}
			try {
				const { text, structured } = tool.handler((params?.arguments as Record<string, unknown>) ?? {});
				return rpc(id, { content: [{ type: 'text', text }], structuredContent: structured, isError: false });
			} catch (err) {
				return rpc(id, {
					content: [{ type: 'text', text: `Tool "${name}" failed: ${(err as Error).message}` }],
					isError: true
				});
			}
		}
		case 'resources/list':
			return rpc(id, { resources: [] });
		case 'prompts/list':
			return rpc(id, { prompts: [] });
		default:
			return rpcError(id, -32601, `Method "${method}" is not implemented.`, {
				supported: ['initialize', 'ping', 'tools/list', 'tools/call', 'resources/list', 'prompts/list']
			});
	}
}

/** The server card served at /mcp/server-card and /.well-known/mcp/server-card.json. */
export function serverCard() {
	return {
		name: SERVER_INFO.name,
		title: SERVER_INFO.title,
		description:
			'Read-only MCP access to zero8.dev — the profile, projects, consulting services, and writing of Ashutosh Tripathi (zero8). No authentication.',
		version: SERVER_INFO.version,
		websiteUrl: siteConfig.url,
		documentationUrl: `${siteConfig.url}/developers`,
		privacyPolicyUrl: `${siteConfig.url}/privacy`,
		termsOfServiceUrl: `${siteConfig.url}/legal`,
		remotes: [{ type: 'streamable-http', url: `${siteConfig.url}/mcp` }],
		capabilities: { tools: { listChanged: false } },
		authentication: { type: 'none', required: false },
		instructions: INSTRUCTIONS,
		tools: TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema }))
	};
}
