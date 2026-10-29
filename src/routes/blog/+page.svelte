<script lang="ts">
	import { TopNav, Footer, PostListItem } from '$lib/design/lib';
	import { siteConfig } from '$lib/data/site';
	import { blogGraph } from '$lib/data/schema';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const postItems = $derived(
		data.posts.map((p) => ({
			date: p.date,
			title: p.title,
			read: p.readTime,
			href: `/blog/${p.slug}`
		}))
	);

	const tags = $derived(data.tags);
</script>

<svelte:head>
	<title>Writing · zero8.dev</title>
	<meta name="description" content="Essays on developer tools, AI memory, agent systems, email deliverability, and the craft of software engineering — written by Ashutosh Tripathi." />
	<link rel="canonical" href="{siteConfig.url}/blog" />
	<meta property="og:title" content="Writing · zero8.dev" />
	<meta property="og:description" content="Essays on developer tools, AI memory, agent systems, email deliverability, and the craft of software engineering — written by Ashutosh Tripathi." />
	<meta property="og:url" content="{siteConfig.url}/blog" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{siteConfig.url}/og/writing.png" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Writing · zero8.dev" />
	<meta name="twitter:description" content="Essays on developer tools, AI memory, agent systems, email deliverability, and the craft of software engineering — written by Ashutosh Tripathi." />
	<meta name="twitter:image" content="{siteConfig.url}/og/writing.png" />
</svelte:head>

<JsonLd data={blogGraph} />

<TopNav active="writing" />
<main id="main" class="column">
	<h1>Writing</h1>
	<nav class="tags" aria-label="Filter by topic">
		{#each tags as t}
			<a href="/blog/tag/{t.tag}" class="tag">{t.tag}<span class="count">{t.count}</span></a>
		{/each}
	</nav>
	<ul>
		{#each postItems as p}
			<PostListItem date={p.date} title={p.title} read={p.read} href={p.href} />
		{/each}
	</ul>
</main>
<Footer />

<style>
	.column {
		width: 100%;
		max-width: var(--wide-width);
		margin: 0 auto;
		padding: 64px 32px 80px;
	}
	h1 {
		font-size: 40px;
		font-weight: 700;
		letter-spacing: -0.03em;
		color: var(--fg);
		margin: 0 0 48px;
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 40px;
	}
	.tag {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-muted);
		text-decoration: none;
		padding: 4px 10px;
		border: 1px solid var(--hairline);
		border-radius: 4px;
		transition: color 150ms ease, border-color 150ms ease;
	}
	.tag:hover {
		color: var(--peach-500);
		border-color: var(--peach-500);
	}
	.count {
		font-size: 10px;
		color: var(--fg-faint);
	}
	ul { list-style: none; margin: 0; padding: 0; }
	@media (max-width: 640px) {
		.column { padding: 48px 20px 64px; }
	}
</style>
