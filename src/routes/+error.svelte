<script lang="ts">
	import { page } from '$app/state';
	import { TopNav, Footer, Kicker } from '$lib/design/lib';

	const status = $derived(page.status);
	const isNotFound = $derived(status === 404);
</script>

<svelte:head>
	<title>{status} · {isNotFound ? 'Page not found' : 'Something went wrong'} — zero8.dev</title>
	<meta name="robots" content="noindex, follow" />
	<meta
		name="description"
		content="That page does not exist on zero8.dev. Recovery links: the writing index, projects, the developer portal, llms.txt, and the sitemap."
	/>
</svelte:head>

<div class="page">
	<TopNav active="" />
	<main id="main" class="column">
		<Kicker accent>ERROR {status}</Kicker>
		<h1>{isNotFound ? 'Page not found' : 'Something went wrong'}</h1>
		<p class="lede">
			{#if isNotFound}
				No resource exists at <code>{page.url.pathname}</code> on zero8.dev. Nothing here was
				deleted quietly — that path never existed.
			{:else}
				{page.error?.message ?? 'An unexpected error occurred.'}
			{/if}
		</p>

		<h2>Where to look instead</h2>
		<ul>
			<li><a href="/">Home</a> — what I build and who I am</li>
			<li><a href="/blog">Writing</a> — every published post</li>
			<li><a href="/work">Work</a> — projects, with source links</li>
			<li><a href="/about">About</a> — background and focus</li>
			<li><a href="/contact">Contact</a> — one email address, no form</li>
			<li><a href="/developers">Developer portal</a> — the public API and its docs</li>
		</ul>

		<h2>Machine-readable indexes</h2>
		<ul>
			<li><a href="/llms.txt">/llms.txt</a> — the whole site guide in one request</li>
			<li><a href="/sitemap.xml">/sitemap.xml</a> — every canonical URL</li>
			<li><a href="/api/v1">/api/v1</a> — JSON API discovery document</li>
			<li><a href="/openapi.json">/openapi.json</a> — OpenAPI 3.1 description</li>
			<li><a href="/feed.xml">/feed.xml</a> — RSS</li>
		</ul>

		<p class="agent-note">
			Posts live under <code>/blog/&lt;slug&gt;</code>; <a href="/api/v1/posts">/api/v1/posts</a>
			lists every valid slug. This page is also served as Markdown — request it with
			<code>Accept: text/markdown</code> or append <code>.md</code> to the path.
		</p>
	</main>
	<Footer />
</div>

<style>
	.page { background: var(--bg); color: var(--fg); font-family: var(--font-body); flex: 1; display: flex; flex-direction: column; }
	.column { width: 100%; max-width: var(--content-width); margin: 0 auto; padding: 80px 32px 64px; flex: 1; }
	h1 {
		font-family: var(--font-sans);
		font-size: clamp(36px, 5vw, 52px);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: var(--lh-tight);
		margin: var(--s-5) 0 var(--s-5);
	}
	h2 {
		font-family: var(--font-sans);
		font-size: 20px;
		font-weight: 600;
		letter-spacing: -0.02em;
		margin: var(--s-8) 0 var(--s-4);
	}
	.lede { font-size: 17px; color: var(--fg-muted); line-height: 1.7; margin: 0 0 var(--s-6); }
	ul { margin: 0 0 var(--s-5); padding-left: 20px; }
	li { font-size: 16px; color: var(--fg-muted); line-height: 1.8; }
	a { color: var(--fg); text-decoration: underline; text-decoration-color: var(--hairline); text-underline-offset: 3px; }
	a:hover { color: var(--peach-500); text-decoration-color: var(--peach-500); }
	code { font-family: var(--font-mono); font-size: 13px; overflow-wrap: anywhere; }
	.agent-note {
		margin: var(--s-9) 0 0;
		padding-top: var(--s-5);
		border-top: 1px solid var(--hairline);
		font-family: var(--font-mono);
		font-size: 12px;
		line-height: 1.8;
		color: var(--fg-faint);
	}
	@media (max-width: 640px) {
		.column { padding: var(--s-7) 20px var(--s-8); }
		h1 { font-size: 30px; }
	}
</style>
