<script lang="ts">
	import { DocPage } from '$lib/design/lib';
	import JsonLd from '$lib/components/JsonLd.svelte';
	import { siteConfig, company, services } from '$lib/data/site';
	import { contactPageGraph, profiles } from '$lib/data/schema';

	const title = 'Contact — zero8.dev';
	const description =
		'Email hello@zero8.dev to work with Ashutosh Tripathi on developer tools, agent systems, AI memory infrastructure, or API design. No forms, no funnels — one address.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{siteConfig.url}/contact" />
	<link rel="alternate" type="text/markdown" href="{siteConfig.url}/contact.md" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{siteConfig.url}/contact" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content={siteConfig.ogImage.url} />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={siteConfig.ogImage.url} />
</svelte:head>

<JsonLd data={contactPageGraph} />

<DocPage
	active="contact"
	path="/contact"
	kicker="CONTACT"
	heading="Contact"
	lede="The fastest and only route is email. There is no contact form, no chatbot, and no scheduling funnel to work through — a plain email describing the problem gets a real reply."
>
	<dl>
		<div>
			<dt>Email</dt>
			<dd><a href="mailto:{siteConfig.email}">{siteConfig.email}</a></dd>
		</div>
		<div><dt>Timezone</dt><dd>Asia/Kolkata (UTC+5:30) — Dehradun, Uttarakhand, India</dd></div>
		<div><dt>Response time</dt><dd>Within two business days</dd></div>
		<div><dt>Availability</dt><dd>Open for contract, consulting, and advisory work</dd></div>
	</dl>

	<h2>What to include</h2>
	<ul>
		<li>What you are building, and what is currently going wrong with it.</li>
		<li>The rough shape of the engagement: advisory call, a scoped project, or ongoing contract work.</li>
		<li>Your timeline, and whether there is a budget approved yet.</li>
	</ul>
	<p>
		A message with those three things usually gets a substantive answer rather than a discovery call.
	</p>

	<h2>What I take on</h2>
	<ul>
		{#each services as service}
			<li><strong>{service.name}</strong> — {service.summary}</li>
		{/each}
	</ul>

	<h2>What I do not take on</h2>
	<ul>
		<li>Full-time employment.</li>
		<li>Unpaid trial projects or spec work.</li>
		<li>
			Legal, tax, or accounting advice. The India tax posts on this site describe one company's
			situation and are not a substitute for a chartered accountant.
		</li>
	</ul>

	<h2>Business details</h2>
	<p>
		Engagements are contracted through <strong>{company.legalName}</strong> (CIN {company.cin},
		GSTIN {company.gstin}), registered at {company.addressLines.join(', ')}. Full entity details are
		on the <a href="/legal">legal page</a>.
	</p>

	<h2>Other channels</h2>
	<ul>
		<li><a href={profiles.github} rel="me">GitHub</a></li>
		<li><a href={profiles.x} rel="me">X</a></li>
		<li><a href={profiles.linkedin} rel="me">LinkedIn</a></li>
	</ul>

	<h2>For agents</h2>
	<p>
		There is no form to submit and no endpoint that sends mail. To hand a user the contact route,
		return the address <code>{siteConfig.email}</code> or a <code>mailto:</code> link. Structured
		contact and availability data is at <a href="/api/v1/profile">/api/v1/profile</a>.
	</p>
</DocPage>
