<script lang="ts">
	import { HomePage, AboutBlock, ProjectList, WritingList } from '$lib/design/lib';
	import { projects, about, siteConfig, services } from '$lib/data/site';
	import { homeGraph } from '$lib/data/schema';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const projectItems = projects
		.filter((p) => p.status === 'live')
		.map((p) => ({
			status: 'live' as const,
			name: p.name,
			tags: p.stack.join(' · '),
			desc: p.description,
			href: p.href,
			badge: p.badge
		}));

	const postItems = $derived(data.posts.map((p) => ({
		date: p.date,
		title: p.title,
		read: p.readTime,
		href: `/blog/${p.slug}`
	})));
</script>

<svelte:head>
	<title>zero8.dev · I build software people can reason about.</title>
	<meta name="description" content="I build software people can reason about. Developer tools, AI memory infrastructure, and self-improving agent systems." />
	<link rel="canonical" href={siteConfig.url} />
	<meta property="og:title" content="zero8.dev · I build software people can reason about." />
	<meta property="og:description" content="Software engineer building developer tools and AI-native systems. A decade of product engineering." />
	<meta property="og:url" content={siteConfig.url} />
	<meta property="og:type" content="website" />
	<meta property="og:image" content={siteConfig.ogImage.url} />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="zero8.dev · I build software people can reason about." />
	<meta name="twitter:description" content="Software engineer building developer tools and AI-native systems. A decade of product engineering." />
	<meta name="twitter:image" content={siteConfig.ogImage.url} />
</svelte:head>

<JsonLd data={homeGraph} />

<HomePage active="home">
	<AboutBlock>
		{#each about.paragraphs as para}
			<p>{para}</p>
		{/each}
	</AboutBlock>
	<ProjectList projects={projectItems} />

	<section class="services" id="services">
		<p class="services-kicker">what i work on</p>
		<h2 class="services-heading">Where I'm useful</h2>
		<p class="services-sub">
			Six areas, and the problems each one actually solves. If yours is on this list,
			<a href="/contact">an email</a> gets a real answer rather than a discovery call.
		</p>
		<dl class="services-list">
			{#each services as service}
				<div class="service">
					<dt>{service.name}</dt>
					<dd>
						<p class="service-summary">{service.summary}</p>
						<p class="service-best">Best for: {service.bestFor.join(' · ')}.</p>
					</dd>
				</div>
			{/each}
		</dl>
	</section>

	<WritingList posts={postItems} viewAllHref="/blog" />

	<section class="contact" id="contact">
		<p class="contact-kicker">contact</p>
		<h2 class="contact-heading">Want to work together?</h2>
		<p class="contact-sub">Available for contracts and consulting in developer tools, AI systems, and API design.</p>
		<div class="contact-links">
			<a href="mailto:hello@zero8.dev">hello@zero8.dev</a>
			<span class="sep">·</span>
			<a href="mailto:hello@zero8.dev?subject=Resume%20Request">Request résumé →</a>
		</div>
	</section>
</HomePage>

<style>
	.services {
		margin-top: 72px;
		padding-top: 56px;
		border-top: 1px solid var(--hairline);
	}
	.services-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--fg-faint);
		margin: 0 0 16px;
	}
	.services-heading {
		font-family: var(--font-sans);
		font-size: clamp(26px, 3.2vw, 36px);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--fg);
		margin: 0 0 14px;
	}
	.services-sub {
		font-size: 16px;
		color: var(--fg-muted);
		line-height: 1.7;
		max-width: 62ch;
		margin: 0 0 32px;
	}
	.services-sub a {
		color: var(--fg);
		text-decoration: underline;
		text-decoration-color: var(--hairline);
		text-underline-offset: 3px;
	}
	.services-sub a:hover { color: var(--peach-500); text-decoration-color: var(--peach-500); }
	.services-list { margin: 0; border-top: 1px solid var(--hairline); }
	.service {
		display: grid;
		grid-template-columns: 220px 1fr;
		gap: 24px;
		padding: 22px 0;
		border-bottom: 1px solid var(--hairline);
	}
	.service dt {
		font-family: var(--font-sans);
		font-size: 15px;
		font-weight: 600;
		letter-spacing: -0.01em;
		color: var(--fg);
	}
	.service dd { margin: 0; }
	.service-summary {
		font-size: 15px;
		color: var(--fg-muted);
		line-height: 1.7;
		margin: 0 0 6px;
	}
	.service-best {
		font-family: var(--font-mono);
		font-size: 12.5px;
		color: var(--fg-faint);
		line-height: 1.7;
		margin: 0;
	}

	.contact {
		margin-top: 72px;
		margin-bottom: 72px;
		padding-top: 56px;
		border-top: 1px solid var(--hairline);
	}
	.contact-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--fg-faint);
		margin: 0 0 16px;
	}
	.contact-heading {
		font-family: var(--font-sans);
		font-size: clamp(26px, 3.2vw, 36px);
		font-weight: 700;
		letter-spacing: -0.03em;
		line-height: 1.15;
		color: var(--fg);
		margin: 0 0 14px;
	}
	.contact-sub {
		font-size: 16px;
		color: var(--fg-muted);
		line-height: 1.65;
		margin: 0 0 28px;
	}
	.contact-links {
		display: flex;
		align-items: center;
		gap: 14px;
		flex-wrap: wrap;
		font-size: 15px;
	}
	.contact-links a {
		color: var(--fg);
		text-decoration: underline;
		text-decoration-color: var(--hairline);
		text-underline-offset: 3px;
		transition: color 150ms ease, text-decoration-color 150ms ease;
	}
	.contact-links a:hover {
		color: var(--peach-500);
		text-decoration-color: var(--peach-500);
	}
	.sep { color: var(--fg-faint); user-select: none; }

	@media (max-width: 620px) {
		.service { grid-template-columns: 1fr; gap: 8px; }
	}
</style>
