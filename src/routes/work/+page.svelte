<script lang="ts">
	import { TopNav, Footer, Kicker } from '$lib/design/lib';
	import { projects, siteConfig } from '$lib/data/site';
	import { workGraph, breadcrumbSchema } from '$lib/data/schema';
	import JsonLd from '$lib/components/JsonLd.svelte';

	const workBreadcrumbs = breadcrumbSchema([
		{ name: 'Home', url: siteConfig.url },
		{ name: 'Work' }
	]);

	const current = projects.filter((p) => p.status === 'live');
	const past = projects.filter((p) => p.status !== 'live');
</script>

<svelte:head>
	<title>work · zero8.dev</title>
	<meta name="description" content="Selected projects by Ashutosh Tripathi — active work and past projects in developer tools, AI infrastructure, and product engineering." />
	<link rel="canonical" href="{siteConfig.url}/work" />
	<meta property="og:title" content="work · zero8.dev" />
	<meta property="og:description" content="Selected projects by Ashutosh Tripathi — active work and past projects in developer tools, AI infrastructure, and product engineering." />
	<meta property="og:url" content="{siteConfig.url}/work" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content="{siteConfig.url}/og/work.png" />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="work · zero8.dev" />
	<meta name="twitter:description" content="Selected projects by Ashutosh Tripathi — active work and past projects in developer tools, AI infrastructure, and product engineering." />
	<meta name="twitter:image" content="{siteConfig.url}/og/work.png" />
</svelte:head>

<JsonLd data={workGraph} />
<JsonLd data={workBreadcrumbs} />

<TopNav active="work" />
<main id="main" class="column">
	<Kicker accent>ASHUTOSH TRIPATHI · SELECTED WORK</Kicker>
	<h1>work</h1>
	<p class="lede">Active projects and past work. Some are still growing, some shipped and moved on.</p>

	<div class="projects">
		{#each current as project}
			<article class="project">
				<div class="meta">
					<span class="status-pill live">● live</span>
					{#if project.badge}
						<span class="version-badge">{project.badge}</span>
					{/if}
					<span class="role">{project.role}</span>
				</div>
				<h2 class="name">{project.name}</h2>
				<p class="desc">{project.description}</p>
				<div class="footer-row">
					<span class="stack">{project.stack.join(' · ')}</span>
					{#if project.href}
						<a href={project.href} class="link" target="_blank" rel="noopener noreferrer">GitHub →</a>
					{/if}
				</div>
			</article>
		{/each}
	</div>

	<h2 class="section-label">Past work</h2>

	<div class="projects">
		{#each past as project}
			<article class="project">
				<div class="meta">
					{#if project.status === 'sunset'}
						<span class="status-pill sunset">○ sunset</span>
					{:else}
						<span class="status-pill delivered">○ delivered</span>
					{/if}
					<span class="role">{project.role}</span>
				</div>
				<h2 class="name">{project.name}</h2>
				<p class="desc">{project.description}</p>
				<div class="footer-row">
					<span class="stack">{project.stack.join(' · ')}</span>
					{#if project.href}
						<a href={project.href} class="link" target="_blank" rel="noopener noreferrer">GitHub →</a>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</main>
<Footer />

<style>
	.column {
		width: 100%;
		max-width: var(--wide-width);
		margin: 0 auto;
		padding: 80px 32px 64px;
	}

	h1 {
		font-family: var(--font-sans);
		font-size: clamp(40px, 6vw, 64px);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: var(--lh-tight);
		color: var(--fg);
		margin: var(--s-5) 0 var(--s-5);
		text-wrap: balance;
	}

	.lede {
		font-size: 19px;
		color: var(--fg-muted);
		line-height: var(--lh-base);
		margin: 0 0 var(--s-8);
	}

	.section-label {
		font-family: var(--font-sans);
		font-size: clamp(26px, 3.2vw, 36px);
		font-weight: 700;
		letter-spacing: -0.03em;
		color: var(--fg);
		margin: 72px 0 var(--s-5);
		padding-top: 56px;
		border-top: 1px solid var(--hairline);
	}

	.projects {
		display: flex;
		flex-direction: column;
	}

	.project {
		padding: var(--s-7) 0;
		border-top: 1px solid var(--hairline);
	}

	.project:last-child {
		border-bottom: 1px solid var(--hairline);
	}

	.meta {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		margin-bottom: var(--s-3);
		flex-wrap: wrap;
	}

	.status-pill {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.05em;
	}

	.status-pill.live { color: var(--peach-500); }
	.status-pill.sunset { color: var(--fg-faint); }
	.status-pill.delivered { color: var(--fg-faint); }

	.version-badge {
		font-family: var(--font-mono);
		font-size: 10px;
		letter-spacing: 0.04em;
		color: var(--peach-500);
		border: 1px solid color-mix(in srgb, var(--peach-500) 35%, transparent);
		padding: 1px 6px;
		border-radius: 4px;
	}

	.role {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-faint);
	}

	.name {
		font-family: var(--font-sans);
		font-size: 28px;
		font-weight: 700;
		letter-spacing: -0.025em;
		color: var(--fg);
		margin: 0 0 var(--s-4);
		line-height: var(--lh-tight);
	}

	.desc {
		font-size: 16px;
		color: var(--fg-muted);
		line-height: var(--lh-base);
		margin: 0 0 var(--s-5);
	}

	.footer-row {
		display: flex;
		align-items: baseline;
		gap: var(--s-5);
		flex-wrap: wrap;
	}

	.stack {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-faint);
		letter-spacing: -0.01em;
	}

	.link {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-muted);
		text-decoration: none;
		transition: color var(--dur-fast) ease;
	}

	.link:hover {
		color: var(--peach-500);
	}

	@media (max-width: 640px) {
		.column { padding: var(--s-7) var(--s-5) var(--s-8); }
		h1 { font-size: 32px; }
		.name { font-size: 22px; }
	}
</style>
