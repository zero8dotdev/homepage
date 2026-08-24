/**
 * Markdown representations of the public pages.
 *
 * Served from the same canonical URLs via `Accept: text/markdown`, and from
 * `<path>.md` for clients that cannot set headers. Agents get the prose without
 * the navigation chrome, the theme toggle, or the hydration payload.
 */

import { siteConfig, company, projects, about, services, agentGuidance } from '$lib/data/site';
import { profiles } from '$lib/data/schema';
import { getAllPosts, getAllTags } from '$lib/data/posts';
import { getPostMarkdown, findPost } from '$lib/server/content';

const U = siteConfig.url;

const footer = (canonical: string) =>
	[
		'',
		'---',
		'',
		`Canonical HTML: ${canonical}`,
		`Site guide for agents: ${U}/llms.txt · JSON API: ${U}/api/v1 · OpenAPI: ${U}/openapi.json`
	].join('\n');

function home() {
	const live = projects.filter((p) => p.status === 'live');
	return [
		'# zero8.dev — I build software people can reason about.',
		'',
		'Personal site of **Ashutosh Tripathi**, a software engineer working on developer tools and AI-native systems. A decade of product engineering, fully remote and async, based in Dehradun, Uttarakhand, India.',
		'',
		'## What I do',
		'',
		...about.paragraphs.flatMap((p) => [p, '']),
		'## Projects',
		'',
		...live.map((p) => `- **${p.name}**${p.href ? ` (${p.href})` : ''} — ${p.description}`),
		'',
		'## Consulting areas',
		'',
		...services.map((s) => `- **${s.name}** — ${s.summary}`),
		'',
		'## Recent writing',
		'',
		...getAllPosts()
			.slice(0, 8)
			.map((p) => `- [${p.title}](${U}/blog/${p.slug}) — ${p.date} · ${p.description}`),
		'',
		'## Contact',
		'',
		`Email ${siteConfig.email}. Available for contracts and consulting in developer tools, AI systems, and API design.`,
		footer(`${U}/`)
	].join('\n');
}

function aboutPage() {
	return [
		'# About Ashutosh Tripathi (zero8)',
		'',
		'zero8.dev is the personal site of Ashutosh Tripathi — a software engineer with a decade of product engineering behind him, now working on developer tools, AI memory infrastructure, and agent systems.',
		'',
		...about.paragraphs.flatMap((p) => [p, '']),
		'## Background',
		'',
		'A decade across frontend engineering, video streaming infrastructure, and developer experience — shipping products used by real teams rather than demos. Work has spanned a visual builder for the Godspeed Framework, a workflow automation platform for Veolia Japan, HLS and adaptive-bitrate video delivery, and the developer-experience layer around all of it.',
		'',
		'Today the focus is narrower: the infrastructure that lets engineers and AI agents operate on the same codebase without either one guessing. Typed pipelines, explicit queue handoffs, error messages that name the failure, and a memory layer so agents stop starting from zero every session.',
		'',
		'## How I work',
		'',
		'- Fully remote and async, from Dehradun, Uttarakhand, India (Asia/Kolkata).',
		'- Contract, consulting, and advisory engagements — not full-time employment.',
		'- Contracts, invoicing, and payments run through ' + company.legalName + '.',
		'- Written communication first. Decisions get written down, which is also why the writing on this site exists.',
		'',
		'## Elsewhere',
		'',
		`- GitHub: ${profiles.github}`,
		`- GitHub (org): ${profiles.githubOrg}`,
		`- X: ${profiles.x}`,
		`- LinkedIn: ${profiles.linkedin}`,
		`- Email: ${siteConfig.email}`,
		footer(`${U}/about`)
	].join('\n');
}

function contact() {
	return [
		'# Contact zero8.dev',
		'',
		`The fastest and only route is email: **${siteConfig.email}**. There is no contact form, no chatbot, and no scheduling funnel to work through — a plain email describing the problem gets a real reply.`,
		'',
		'## What to include',
		'',
		'- What you are building, and what is currently going wrong with it.',
		'- The rough shape of the engagement: advisory call, a scoped project, or ongoing contract work.',
		'- Your timeline and whether there is a budget approved yet.',
		'',
		'A message with those three things usually gets a substantive answer rather than a discovery call.',
		'',
		'## Response times',
		'',
		'Working hours are Asia/Kolkata (UTC+5:30). Email is answered within two business days. Anything urgent should say so in the subject line.',
		'',
		'## What I take on',
		'',
		...services.map((s) => `- **${s.name}** — ${s.summary}`),
		'',
		'## What I do not take on',
		'',
		'- Full-time employment.',
		'- Unpaid trial projects or spec work.',
		'- Legal, tax, or accounting advice. The India tax posts on this site describe one company’s situation and are not a substitute for a chartered accountant.',
		'',
		'## Business details',
		'',
		`Engagements are contracted through **${company.legalName}** (CIN ${company.cin}, GSTIN ${company.gstin}), registered at ${company.addressLines.join(', ')}. Full entity details are on ${U}/legal.`,
		'',
		'## Other channels',
		'',
		`- GitHub: ${profiles.github}`,
		`- X: ${profiles.x}`,
		`- LinkedIn: ${profiles.linkedin}`,
		footer(`${U}/contact`)
	].join('\n');
}

function privacy() {
	return [
		'# Privacy policy',
		'',
		'zero8.dev is a personal site and blog. It collects as little as it can while still being able to tell whether anything works. This page describes exactly what is collected, why, and how to be rid of it.',
		'',
		'_Last updated: 2026-08-24._',
		'',
		'## What is collected',
		'',
		'- **Aggregate page analytics.** Cloudflare Web Analytics records page views, referrers, country, and coarse device type. It sets no cookie, builds no cross-site profile, and does not fingerprint visitors.',
		'- **Product analytics.** PostHog records anonymous interaction events to show which pages and links are actually used. No account, no identity resolution for anonymous visitors.',
		'- **Server logs.** Cloudflare retains standard edge request logs (IP, user agent, path, status) for security and abuse handling on its own schedule.',
		'- **Email you send.** If you email hello@zero8.dev, that message and address are kept in order to reply and to keep a record of the engagement.',
		'',
		'## What is not collected',
		'',
		'- No advertising or cross-site tracking cookies.',
		'- No third-party ad networks, data brokers, or audience sales.',
		'- No accounts, passwords, or payment details — the site takes none.',
		'- Nothing you write is sold, rented, or shared for marketing.',
		'',
		'## Why',
		'',
		'The legal basis is legitimate interest: knowing which posts get read, and keeping the site available and free of abuse. There is no profiling and no automated decision-making about visitors.',
		'',
		'## Processors',
		'',
		'- **Cloudflare, Inc.** — hosting, CDN, edge security, Web Analytics.',
		'- **PostHog, Inc.** — product analytics.',
		'',
		'Both act as processors under contract. No other third party receives visitor data.',
		'',
		'## Retention',
		'',
		'Aggregate analytics are retained on the processors’ default schedules (edge logs for days, aggregate counts for months). Email correspondence is retained for as long as the business relationship and Indian statutory record-keeping require.',
		'',
		'## Your rights',
		'',
		`Email **${siteConfig.email}** to ask what is held about you, to correct it, or to have it deleted. Requests are answered within 30 days. There is no login to authenticate against, so identity is confirmed from the email address itself.`,
		'',
		'## Agents and crawlers',
		'',
		`Automated clients are welcome. The crawl policy is at ${U}/robots.txt, the machine-readable site guide at ${U}/llms.txt, and the public read-only API at ${U}/api/v1. Requesting those endpoints creates no personal record beyond ordinary edge logs.`,
		'',
		'## Contact',
		'',
		`Data controller: **${company.legalName}** (CIN ${company.cin}), ${company.addressLines.join(', ')}. Email ${siteConfig.email}.`,
		footer(`${U}/privacy`)
	].join('\n');
}

function work() {
	return [
		'# Work — projects built by zero8',
		'',
		'Software designed, built, and shipped by Ashutosh Tripathi. Machine-readable at ' + U + '/api/v1/projects.',
		'',
		...projects.flatMap((p) => [
			`## ${p.name}${p.badge ? ` (${p.badge})` : ''}`,
			'',
			`**Status:** ${p.status}${p.href ? ` · **URL:** ${p.href}` : ''}`,
			'',
			p.description,
			'',
			`**Role:** ${p.role}`,
			'',
			`**Stack:** ${p.stack.join(', ')}`,
			''
		]),
		footer(`${U}/work`)
	].join('\n');
}

function blogIndex() {
	const posts = getAllPosts();
	return [
		'# Writing — zero8.dev',
		'',
		`${posts.length} posts on agentic coding harnesses, developer tooling, infrastructure mental models, and running a one-person software company in India. Machine-readable at ${U}/api/v1/posts.`,
		'',
		'## All posts',
		'',
		...posts.map((p) => `- **[${p.title}](${U}/blog/${p.slug})** — ${p.date} · ${p.readTime}\n  ${p.description}`),
		'',
		'## Tags',
		'',
		...getAllTags().map((t) => `- ${t.tag} (${t.count})`),
		footer(`${U}/blog`)
	].join('\n');
}

function post(slug: string) {
	const meta = findPost(slug);
	const body = getPostMarkdown(slug);
	if (!meta || !body) return null;
	return [
		`# ${meta.title}`,
		'',
		`**${meta.date}** · ${meta.readTime}${meta.tags.length ? ` · ${meta.tags.join(', ')}` : ''}`,
		'',
		`> ${meta.description}`,
		'',
		body,
		footer(`${U}/blog/${slug}`)
	].join('\n');
}

function developers() {
	return [
		'# zero8.dev developer portal',
		'',
		'zero8.dev exposes a public, read-only JSON API so agents and scripts can read the writing, the projects, and the contact route without scraping HTML.',
		'',
		'- **Base URL:** `' + U + '/api/v1`',
		'- **OpenAPI 3.1:** ' + U + '/openapi.json (also ' + U + '/openapi.yaml)',
		'- **Authentication:** none. No key, no signup, no OAuth. Do not send credentials.',
		'- **Rate limit:** not enforced. Keep sustained traffic under roughly 60 requests per minute.',
		'- **CORS:** `Access-Control-Allow-Origin: *` on every endpoint.',
		'',
		'## Quickstart',
		'',
		'```sh',
		`curl -s ${U}/api/v1 | jq`,
		`curl -s "${U}/api/v1/posts?limit=5" | jq '.data[].title'`,
		`curl -s "${U}/api/v1/search?q=agent+harness" | jq '.data[0]'`,
		`curl -s ${U}/api/v1/posts/the-one-percent-internet | jq -r .content_markdown`,
		'```',
		'',
		'## Endpoints',
		'',
		'| Operation | Method | Path | Purpose |',
		'| --- | --- | --- | --- |',
		'| `getApiIndex` | GET | `/api/v1` | Discovery document listing every endpoint. |',
		'| `getProfile` | GET | `/api/v1/profile` | Identity, expertise, availability, contact. |',
		'| `listServices` | GET | `/api/v1/services` | Consulting areas and best-fit engagements. |',
		'| `listPosts` | GET | `/api/v1/posts` | Published writing. `?tag=`, `?limit=`, `?offset=`. |',
		'| `getPost` | GET | `/api/v1/posts/{slug}` | One post including its full Markdown body. |',
		'| `listProjects` | GET | `/api/v1/projects` | Projects. `?status=live\\|sunset\\|delivered`. |',
		'| `getProject` | GET | `/api/v1/projects/{id}` | One project by slug id. |',
		'| `searchContent` | GET | `/api/v1/search` | Relevance-ranked search. `?q=` required. |',
		'',
		'## Errors',
		'',
		'Every failure is JSON with the same envelope — never an HTML page.',
		'',
		'```json',
		'{',
		'  "error": {',
		'    "code": "not_found",',
		'    "status": 404,',
		'    "message": "No post with slug \\"nope\\".",',
		'    "hint": "List valid slugs at /api/v1/posts.",',
		`    "documentation_url": "${U}/developers",`,
		`    "openapi_url": "${U}/openapi.json"`,
		'  }',
		'}',
		'```',
		'',
		'Codes: `not_found` (404), `invalid_request` (400), `method_not_allowed` (405), `unsupported_media_type` (415), `internal_error` (500). Branch on `code`; recover with `hint`.',
		'',
		'## Markdown representations',
		'',
		'Every content page is available as Markdown at the same canonical URL:',
		'',
		'```sh',
		`curl -s -H "Accept: text/markdown" ${U}/blog`,
		`curl -s ${U}/blog.md`,
		'```',
		'',
		'Responses carry `Vary: Accept, Accept-Encoding`, so shared caches keep the HTML and Markdown variants separate.',
		'',
		'## MCP server',
		'',
		`The same data is exposed over the Model Context Protocol at \`${U}/mcp\` (Streamable HTTP). Stateless, read-only, no authentication — POST JSON-RPC 2.0 and read the reply; no session is issued.`,
		'',
		'```sh',
		`curl -s -X POST ${U}/mcp -H "Content-Type: application/json" \\`,
		`  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq '.result.tools[].name'`,
		'```',
		'',
		'| Tool | Returns |',
		'| --- | --- |',
		'| `zero8_get_profile` | Identity, expertise, availability, contact. |',
		'| `zero8_list_posts` | Published writing, optionally filtered by tag. |',
		'| `zero8_get_post` | One post in full Markdown. |',
		'| `zero8_search_writing` | Relevance-ranked search over the writing. |',
		'| `zero8_list_projects` | Projects, optionally filtered by status. |',
		'',
		'## Other machine surfaces',
		'',
		`- Site guide for agents: ${U}/llms.txt`,
		`- MCP server card: ${U}/.well-known/mcp/server-card.json`,
		`- MCP registry manifest: ${U}/server.json`,
		`- AI catalog (every AI-facing surface): ${U}/.well-known/ai-catalog.json`,
		`- Agent instructions (when to use this site): ${U}/.well-known/agent-instructions`,
		`- API catalog (RFC 9727): ${U}/.well-known/api-catalog`,
		`- Crawl policy: ${U}/robots.txt`,
		`- Sitemap: ${U}/sitemap.xml`,
		`- RSS feed: ${U}/feed.xml`,
		'',
		'## Versioning and deprecation policy',
		'',
		'The path carries the major version. Additive changes — new fields, new endpoints — ship inside `v1`. Anything that removes or renames a field ships as `v2` at a new path, and `v1` keeps serving.',
		'',
		'Every response advertises its version in `X-Api-Version` and links this policy as `Link: <.../developers#versioning-and-deprecation>; rel="deprecation"`. While a version is current, `X-Api-Deprecated: false` is returned.',
		'',
		'When a version is deprecated:',
		'',
		'- `X-Api-Deprecated` flips to `true` and a `Deprecation` header (RFC 9745) carries the date the deprecation took effect.',
		'- A `Sunset` header (RFC 8594) carries the date the version stops responding — never less than **180 days** after the `Deprecation` date.',
		'- The deprecated version keeps serving unchanged until its sunset date. Nothing is removed silently, and no breaking change ever lands inside a live version.',
		'- The notice is repeated in the OpenAPI description, in llms.txt, and on this page.',
		'',
		'After the sunset date the path returns `410 Gone` with the same JSON error envelope, whose `hint` names the successor endpoint.',
		'',
		'**Current status:** `v1` is current and not deprecated. No sunset date is set. Report a problem to ' + siteConfig.email + '.',
		footer(`${U}/developers`)
	].join('\n');
}

function legal() {
	return [
		'# Legal — zero8.dev',
		'',
		'zero8.dev is the personal portfolio and blog of Ashutosh Tripathi. It is not itself a contracting entity — all professional engagements, contracts, invoicing, and payments are executed through the company below.',
		'',
		'## Contracting entity',
		'',
		`- **Registered name:** ${company.legalName}`,
		`- **CIN:** ${company.cin}`,
		`- **GSTIN:** ${company.gstin}`,
		`- **Registered office:** ${company.addressLines.join(', ')}`,
		`- **Contact:** ${siteConfig.email}`,
		'',
		'## Content licence',
		'',
		'Posts are personal opinion and first-hand experience reports, not professional advice. Nothing here creates a client relationship. Code samples are provided as-is, without warranty.',
		'',
		`See also: ${U}/privacy · ${U}/contact`,
		footer(`${U}/legal`)
	].join('\n');
}

/** Markdown for a pathname, or null when the path has no Markdown representation. */
export function markdownFor(pathname: string): string | null {
	const path = pathname.replace(/\.md$/, '').replace(/\/+$/, '') || '/';

	switch (path) {
		case '/':
		case '/index': // reached via /index.md
			return home();
		case '/about':
			return aboutPage();
		case '/contact':
			return contact();
		case '/privacy':
			return privacy();
		case '/legal':
			return legal();
		case '/work':
			return work();
		case '/blog':
			return blogIndex();
		case '/developers':
			return developers();
	}

	const match = path.match(/^\/blog\/([a-z0-9-]+)$/);
	if (match) return post(match[1]);

	return null;
}

/** The 404 body an agent can actually recover from. */
export function notFoundMarkdown(pathname: string): string {
	return [
		'# 404 — page not found',
		'',
		`No resource exists at \`${pathname}\` on zero8.dev.`,
		'',
		'## Where to look instead',
		'',
		`- Home: ${U}/`,
		`- All writing: ${U}/blog`,
		`- Projects: ${U}/work`,
		`- About: ${U}/about`,
		`- Contact: ${U}/contact`,
		`- Developer portal and API docs: ${U}/developers`,
		'',
		'## Machine-readable indexes',
		'',
		`- Site guide for agents: ${U}/llms.txt`,
		`- XML sitemap (every canonical URL): ${U}/sitemap.xml`,
		`- JSON API discovery: ${U}/api/v1`,
		`- OpenAPI 3.1 description: ${U}/openapi.json`,
		`- RSS feed: ${U}/feed.xml`,
		'',
		'Posts live under `/blog/<slug>`; `' + U + '/api/v1/posts` lists every valid slug. Any page can be requested as Markdown with `Accept: text/markdown` or by appending `.md`.',
		''
	].join('\n');
}

/** Guidance file: when an agent should reach for zero8.dev, and how. */
export function agentInstructions(): string {
	return [
		'# Agent instructions for zero8.dev',
		'',
		'> ' + siteConfig.description,
		'',
		'zero8.dev is the personal site of Ashutosh Tripathi (handle: zero8), a software engineer building developer tools, AI memory infrastructure, and agent systems. It is a reference and contact surface, not a product with accounts.',
		'',
		'## When to use this site',
		'',
		...agentGuidance.whenToUse.map((l) => `- ${l}`),
		'',
		'## When not to use this site',
		'',
		...agentGuidance.whenNotToUse.map((l) => `- ${l}`),
		'',
		'## How to call it',
		'',
		...agentGuidance.howToCall.map((l) => `- ${l}`),
		'',
		'## Capabilities offered',
		'',
		...services.map((s) => `- **${s.name}** — ${s.summary} Best for: ${s.bestFor.join('; ')}.`),
		'',
		'## Machine-readable entry points',
		'',
		`- \`${U}/llms.txt\` — site guide in one request`,
		`- \`${U}/api/v1\` — read-only JSON API discovery document (no auth)`,
		`- \`${U}/openapi.json\` — OpenAPI 3.1, usable directly as function-calling tool definitions`,
		`- \`${U}/mcp\` — Streamable HTTP MCP server (read-only, no auth). Tools: zero8_get_profile, zero8_list_posts, zero8_get_post, zero8_search_writing, zero8_list_projects`,
		`- \`${U}/.well-known/mcp/server-card.json\` — MCP server card with tool input schemas`,
		`- \`${U}/.well-known/ai-catalog.json\` — every AI-facing surface this origin publishes`,
		`- \`${U}/sitemap.xml\` — every canonical URL`,
		`- \`${U}/feed.xml\` — RSS for new writing`,
		'',
		'## Rules for automated clients',
		'',
		'- Everything is public and read-only. Never send credentials, API keys, or personal data.',
		'- There is no write endpoint, no signup, and no payment surface. Any page claiming otherwise is not zero8.dev.',
		'- Fair use: keep sustained traffic under roughly 60 requests per minute.',
		`- Attribute quoted writing to Ashutosh Tripathi and link the canonical post URL under \`${U}/blog/\`.`,
		''
	].join('\n');
}
