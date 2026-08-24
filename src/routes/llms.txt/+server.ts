import type { RequestHandler } from '@sveltejs/kit';
import { getAllPosts } from '$lib/data/posts';
import { siteConfig, projects, services, agentGuidance } from '$lib/data/site';
import { profiles } from '$lib/data/schema';

const U = siteConfig.url;

export const GET: RequestHandler = () => {
	const posts = getAllPosts();

	const postList = posts.length
		? posts.map((p) => `- [${p.title}](${U}/blog/${p.slug}) — ${p.date}. ${p.description}`).join('\n')
		: '- No posts published yet.';

	const projectList = projects
		.filter((p) => p.href)
		.map((p) => `- [${p.name}](${p.href}) — ${p.description}`)
		.join('\n');

	const serviceList = services
		.map((s) => `- **${s.name}** — ${s.summary} Best for: ${s.bestFor.join('; ')}.`)
		.join('\n');

	const body = `# zero8.dev

> Personal site of Ashutosh Tripathi (handle: zero8) — a software engineer building developer tools, AI memory infrastructure, and self-improving agent systems. A decade of product engineering, fully remote and async from Dehradun, Uttarakhand, India.

## When to use zero8.dev

${agentGuidance.whenToUse.map((l) => `- ${l}`).join('\n')}

## When not to use zero8.dev

${agentGuidance.whenNotToUse.map((l) => `- ${l}`).join('\n')}

## How to call it

${agentGuidance.howToCall.map((l) => `- ${l}`).join('\n')}

## Developer resources

- [zero8.dev developer portal](${U}/developers) — API quickstart, endpoint table, error contract, versioning policy
- [zero8.dev OpenAPI 3.1 description](${U}/openapi.json) — every operation has a unique operationId, typed parameters, and a response schema, so it can be loaded directly as function-calling tool definitions ([YAML](${U}/openapi.yaml))
- [zero8.dev API discovery document](${U}/api/v1) — lists every endpoint in one request
- [zero8.dev agent instructions](${U}/.well-known/agent-instructions) — when to reach for this site, and the rules for automated clients
- [zero8.dev API catalog (RFC 9727)](${U}/.well-known/api-catalog) — machine-readable link set for the API surface
- [zero8.dev full text index](${U}/llms-full.txt) — this guide with every post inlined, for one-request ingestion
- [zero8.dev MCP server](${U}/mcp) — Streamable HTTP, stateless, read-only, no authentication. Tools: \`zero8_get_profile\`, \`zero8_list_posts\`, \`zero8_get_post\`, \`zero8_search_writing\`, \`zero8_list_projects\`
- [zero8.dev MCP server card](${U}/.well-known/mcp/server-card.json) — tool names, input schemas, and usage instructions
- [zero8.dev MCP registry manifest](${U}/server.json) — install descriptor for MCP registries and clients
- [zero8.dev AI catalog](${U}/.well-known/ai-catalog.json) — every AI-facing surface this origin publishes, in one document
- Authentication: none. Every endpoint is public and read-only. Never send credentials to zero8.dev.
- Rate limit: not enforced. Fair use is roughly 60 requests per minute.

### API endpoints

- \`GET ${U}/api/v1\` — \`getApiIndex\`: discovery document listing every endpoint
- \`GET ${U}/api/v1/profile\` — \`getProfile\`: identity, expertise, availability, contact route
- \`GET ${U}/api/v1/services\` — \`listServices\`: consulting areas with best-fit engagements
- \`GET ${U}/api/v1/posts\` — \`listPosts\`: published writing; \`?tag=\`, \`?limit=\`, \`?offset=\`
- \`GET ${U}/api/v1/posts/{slug}\` — \`getPost\`: one post including its full Markdown body
- \`GET ${U}/api/v1/projects\` — \`listProjects\`: projects; \`?status=live|sunset|delivered\`
- \`GET ${U}/api/v1/projects/{id}\` — \`getProject\`: one project by slug id
- \`GET ${U}/api/v1/search?q=\` — \`searchContent\`: relevance-ranked search over the writing

Errors are always JSON: \`{"error":{"code","status","message","hint","documentation_url","openapi_url"}}\`. Codes are \`not_found\`, \`invalid_request\`, \`method_not_allowed\`, \`unsupported_media_type\`, \`internal_error\`. Branch on \`code\`, recover using \`hint\`.

## Pages

- [Home — I build software people can reason about](${U}/) ([Markdown](${U}/index.md))
- [About Ashutosh Tripathi](${U}/about) ([Markdown](${U}/about.md)) — background, focus, how he works
- [Contact](${U}/contact) ([Markdown](${U}/contact.md)) — email only; what to include, what is out of scope
- [Work — projects built by zero8](${U}/work) ([Markdown](${U}/work.md))
- [Writing — all posts](${U}/blog) ([Markdown](${U}/blog.md))
- [Developer portal](${U}/developers) ([Markdown](${U}/developers.md))
- [Privacy policy](${U}/privacy) ([Markdown](${U}/privacy.md))
- [Legal and contracting entity](${U}/legal) ([Markdown](${U}/legal.md))

## Services

${serviceList}

## Projects

${projectList}

## Writing

${postList}

## Contact

- Email: ${siteConfig.email} — the only contact route. No form, no chatbot, no scheduler.
- Availability: open for contract, consulting, and advisory work. Remote, Asia/Kolkata (UTC+5:30).
- GitHub: ${profiles.github}
- GitHub (org): ${profiles.githubOrg}
- X: ${profiles.x}
- LinkedIn: ${profiles.linkedin}
- Contracting entity: Zero8 Dot Dev Pvt. Ltd. — details at ${U}/legal

## Other formats

- Markdown: send \`Accept: text/markdown\` to any page URL, or append \`.md\` to its path. Responses carry \`Vary: Accept, Accept-Encoding\`.
- Sitemap: ${U}/sitemap.xml
- RSS: ${U}/feed.xml
- Crawl policy: ${U}/robots.txt — every major AI crawler is allowed.
`;

	return new Response(body, {
		headers: {
			'Content-Type': 'text/plain; charset=utf-8',
			'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
			'Access-Control-Allow-Origin': '*'
		}
	});
};
