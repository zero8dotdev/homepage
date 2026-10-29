<script lang="ts">
	import { DocPage } from '$lib/design/lib';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import { siteConfig, agentGuidance } from '$lib/data/site';
	import { developersPageGraph } from '$lib/data/schema';

	const title = 'zero8.dev developer portal — public API & agent access';
	const description =
		'The zero8.dev public API: read-only JSON endpoints for posts, projects, services, and profile. No key, no signup. OpenAPI 3.1 spec, Markdown content negotiation, and agent instructions.';

	const endpoints = [
		{ op: 'getApiIndex', path: '/api/v1', purpose: 'Discovery document listing every endpoint.' },
		{ op: 'getProfile', path: '/api/v1/profile', purpose: 'Identity, expertise, availability, contact.' },
		{ op: 'listServices', path: '/api/v1/services', purpose: 'Consulting areas and best-fit engagements.' },
		{ op: 'listPosts', path: '/api/v1/posts', purpose: 'Published writing. ?tag=, ?limit=, ?offset=' },
		{ op: 'getPost', path: '/api/v1/posts/{slug}', purpose: 'One post including its full Markdown body.' },
		{ op: 'listProjects', path: '/api/v1/projects', purpose: 'Projects. ?status=live|sunset|delivered' },
		{ op: 'getProject', path: '/api/v1/projects/{id}', purpose: 'One project by slug id.' },
		{ op: 'searchContent', path: '/api/v1/search', purpose: 'Relevance-ranked search. ?q= required.' }
	];
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{siteConfig.url}/developers" />
	<link rel="alternate" type="text/markdown" href="{siteConfig.url}/developers.md" />
	<link rel="service-desc" type="application/vnd.oai.openapi+json" href="{siteConfig.url}/openapi.json" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{siteConfig.url}/developers" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content={siteConfig.ogImage.url} />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={siteConfig.ogImage.url} />
</svelte:head>

<JsonLd data={developersPageGraph} />

<DocPage
	active="developers"
	path="/developers"
	kicker="DEVELOPERS"
	heading="zero8.dev developer portal"
	lede="zero8.dev exposes a public, read-only JSON API so agents and scripts can read the writing, the projects, and the contact route without scraping HTML."
>
	<dl>
		<div><dt>Base URL</dt><dd><code>{siteConfig.url}/api/v1</code></dd></div>
		<div>
			<dt>OpenAPI 3.1</dt>
			<dd><a href="/openapi.json">/openapi.json</a> · <a href="/openapi.yaml">/openapi.yaml</a></dd>
		</div>
		<div><dt>Authentication</dt><dd>None. No key, no signup, no OAuth. Do not send credentials.</dd></div>
		<div><dt>Rate limit</dt><dd>Not enforced. Fair use — under ~60 requests per minute.</dd></div>
		<div><dt>CORS</dt><dd><code>Access-Control-Allow-Origin: *</code> on every endpoint.</dd></div>
	</dl>

	<h2>Quickstart</h2>
	<pre><code>curl -s {siteConfig.url}/api/v1 | jq

curl -s "{siteConfig.url}/api/v1/posts?limit=5" | jq '.data[].title'

curl -s "{siteConfig.url}/api/v1/search?q=agent+harness" | jq '.data[0]'

curl -s {siteConfig.url}/api/v1/posts/the-one-percent-internet | jq -r .content_markdown</code></pre>

	<h2>Endpoints</h2>
	<table>
		<thead>
			<tr><th>Operation</th><th>Method</th><th>Path</th><th>Purpose</th></tr>
		</thead>
		<tbody>
			{#each endpoints as e}
				<tr>
					<td><code>{e.op}</code></td>
					<td>GET</td>
					<td><code>{e.path}</code></td>
					<td>{e.purpose}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<h2>Errors</h2>
	<p>Every failure is JSON with the same envelope — never an HTML page.</p>
	<pre><code>{`{
  "error": {
    "code": "not_found",
    "status": 404,
    "message": "No post with slug \\"nope\\".",
    "hint": "List valid slugs at /api/v1/posts.",
    "documentation_url": "https://zero8.dev/developers",
    "openapi_url": "https://zero8.dev/openapi.json"
  }
}`}</code></pre>
	<p>
		Codes: <code>not_found</code> (404), <code>invalid_request</code> (400),
		<code>method_not_allowed</code> (405), <code>unsupported_media_type</code> (415),
		<code>internal_error</code> (500). Branch on <code>code</code>; recover with <code>hint</code>.
	</p>

	<h2>Markdown representations</h2>
	<p>Every content page is available as Markdown at the same canonical URL:</p>
	<pre><code>curl -s -H "Accept: text/markdown" {siteConfig.url}/blog

curl -s {siteConfig.url}/blog.md</code></pre>
	<p>
		Responses carry <code>Vary: Accept, Accept-Encoding</code>, so shared caches keep the HTML and
		Markdown variants separate.
	</p>

	<h2>When an agent should use zero8.dev</h2>
	<ul>
		{#each agentGuidance.whenToUse as line}<li>{line}</li>{/each}
	</ul>
	<h3>When it should not</h3>
	<ul>
		{#each agentGuidance.whenNotToUse as line}<li>{line}</li>{/each}
	</ul>

	<h2 id="mcp">MCP server</h2>
	<p>
		The same data is exposed over the Model Context Protocol at
		<code>{siteConfig.url}/mcp</code> (Streamable HTTP). It is stateless, read-only, and needs no
		authentication — POST JSON-RPC 2.0 and read the reply; no session is issued.
	</p>
	<pre><code>{`curl -s -X POST ${siteConfig.url}/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}' | jq '.result.tools[].name'`}</code></pre>
	<table>
		<thead><tr><th>Tool</th><th>Returns</th></tr></thead>
		<tbody>
			<tr><td><code>zero8_get_profile</code></td><td>Identity, expertise, availability, contact.</td></tr>
			<tr><td><code>zero8_list_posts</code></td><td>Published writing, optionally filtered by tag.</td></tr>
			<tr><td><code>zero8_get_post</code></td><td>One post in full Markdown.</td></tr>
			<tr><td><code>zero8_search_writing</code></td><td>Relevance-ranked search over the writing.</td></tr>
			<tr><td><code>zero8_list_projects</code></td><td>Projects, optionally filtered by status.</td></tr>
		</tbody>
	</table>
	<p>
		Descriptors: <a href="/.well-known/mcp/server-card.json">server card</a> ·
		<a href="/server.json">registry manifest</a> ·
		<a href="/.well-known/ai-catalog.json">AI catalog</a>
	</p>

	<h2>Other machine surfaces</h2>
	<ul>
		<li><a href="/llms.txt">/llms.txt</a> — site guide for agents, in one request</li>
		<li><a href="/llms-full.txt">/llms-full.txt</a> — the same guide with every post inlined</li>
		<li><a href="/.well-known/agent-instructions">/.well-known/agent-instructions</a> — when to use this site, and how</li>
		<li><a href="/.well-known/api-catalog">/.well-known/api-catalog</a> — RFC 9727 API catalog</li>
		<li><a href="/.well-known/ai-catalog.json">/.well-known/ai-catalog.json</a> — every AI-facing surface in one document</li>
		<li><a href="/mcp">/mcp</a> — Streamable HTTP MCP server (read-only, no auth)</li>
		<li><a href="/server.json">/server.json</a> — MCP registry manifest</li>
		<li><a href="/robots.txt">/robots.txt</a> — crawl policy (all major AI crawlers allowed)</li>
		<li><a href="/sitemap.xml">/sitemap.xml</a> — every canonical URL</li>
		<li><a href="/feed.xml">/feed.xml</a> — RSS for new writing</li>
	</ul>

	<h2 id="versioning-and-deprecation">Versioning and deprecation policy</h2>
	<p>
		The path carries the major version. Additive changes — new fields, new endpoints — ship inside
		<code>v1</code>. Anything that removes or renames a field ships as <code>v2</code> at a new path,
		and <code>v1</code> keeps serving.
	</p>
	<p>
		Every response advertises its version in <code>X-Api-Version</code> and links this policy as
		<code>Link: &lt;…#versioning-and-deprecation&gt;; rel="deprecation"</code>. While a version is
		current, <code>X-Api-Deprecated: false</code> is returned.
	</p>
	<h3>When a version is deprecated</h3>
	<ul>
		<li>
			<code>X-Api-Deprecated</code> flips to <code>true</code> and a
			<code>Deprecation</code> header (RFC 9745) carries the date the deprecation took effect.
		</li>
		<li>
			A <code>Sunset</code> header (RFC 8594) carries the date the version stops responding — never
			less than <strong>180 days</strong> after the <code>Deprecation</code> date.
		</li>
		<li>
			The deprecated version keeps serving unchanged until its sunset date. Nothing is removed
			silently, and no breaking change ever lands inside a live version.
		</li>
		<li>
			The notice is repeated in the OpenAPI description, in <a href="/llms.txt">llms.txt</a>, and on
			this page.
		</li>
	</ul>
	<p>
		After the sunset date the path returns <code>410 Gone</code> with the same JSON error envelope,
		whose <code>hint</code> names the successor endpoint. Report a problem to
		<a href="mailto:{siteConfig.email}">{siteConfig.email}</a>.
	</p>
	<p>
		<strong>Current status:</strong> <code>v1</code> is current and not deprecated. No sunset date is
		set.
	</p>
</DocPage>
