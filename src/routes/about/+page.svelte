<script lang="ts">
	import { DocPage } from '$lib/design/lib';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import { siteConfig, company, about, services } from '$lib/data/site';
	import { aboutPageGraph, profiles } from '$lib/data/schema';

	const title = 'About Ashutosh Tripathi — zero8.dev';
	const description =
		'Ashutosh Tripathi (zero8) is a software engineer building developer tools, AI memory infrastructure, and agent systems. A decade of product engineering, remote from Dehradun, India.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{siteConfig.url}/about" />
	<link rel="alternate" type="text/markdown" href="{siteConfig.url}/about.md" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{siteConfig.url}/about" />
	<meta property="og:type" content="profile" />
	<meta property="og:image" content={siteConfig.ogImage.url} />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={siteConfig.ogImage.url} />
</svelte:head>

<JsonLd data={aboutPageGraph} />

<DocPage
	active="about"
	path="/about"
	kicker="ABOUT"
	heading="About Ashutosh Tripathi"
	lede="zero8.dev is the personal site of Ashutosh Tripathi — a software engineer with a decade of product engineering behind him, now working on developer tools, AI memory infrastructure, and agent systems."
>
	{#each about.paragraphs as para}
		<p>{para}</p>
	{/each}

	<h2>Background</h2>
	<p>
		A decade across frontend engineering, video streaming infrastructure, and developer experience —
		shipping products used by real teams rather than demos. Work has spanned a visual builder for the
		Godspeed Framework, a workflow automation platform for Veolia Japan, HLS and adaptive-bitrate
		video delivery, and the developer-experience layer around all of it.
	</p>
	<p>
		Today the focus is narrower: the infrastructure that lets engineers and AI agents operate on the
		same codebase without either one guessing. Typed pipelines, explicit queue handoffs, error
		messages that name the failure, and a memory layer so agents stop starting from zero every
		session.
	</p>

	<h2>What I work on</h2>
	<ul>
		{#each services as service}
			<li><strong>{service.name}</strong> — {service.summary}</li>
		{/each}
	</ul>

	<h2>How I work</h2>
	<ul>
		<li>Fully remote and async, from Dehradun, Uttarakhand, India (Asia/Kolkata).</li>
		<li>Contract, consulting, and advisory engagements — not full-time employment.</li>
		<li>Contracts, invoicing, and payments run through <a href="/legal">{company.legalName}</a>.</li>
		<li>
			Written communication first. Decisions get written down, which is also why
			<a href="/blog">the writing on this site</a> exists.
		</li>
	</ul>

	<h2>Elsewhere</h2>
	<dl>
		<div><dt>Email</dt><dd><a href="mailto:{siteConfig.email}">{siteConfig.email}</a></dd></div>
		<div><dt>GitHub</dt><dd><a href={profiles.github} rel="me">{profiles.github}</a></dd></div>
		<div><dt>GitHub (org)</dt><dd><a href={profiles.githubOrg} rel="me">{profiles.githubOrg}</a></dd></div>
		<div><dt>X</dt><dd><a href={profiles.x} rel="me">{profiles.x}</a></dd></div>
		<div><dt>LinkedIn</dt><dd><a href={profiles.linkedin} rel="me">{profiles.linkedin}</a></dd></div>
	</dl>

	<p>
		Working together starts with an email — see <a href="/contact">contact</a> for what to include.
	</p>
</DocPage>
