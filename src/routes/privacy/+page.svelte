<script lang="ts">
	import { DocPage } from '$lib/design/lib';
	import { siteConfig, company } from '$lib/data/site';

	const title = 'Privacy policy — zero8.dev';
	const description =
		'What zero8.dev collects (aggregate analytics, nothing else), why, who processes it, how long it is kept, and how to have it deleted.';
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href="{siteConfig.url}/privacy" />
	<link rel="alternate" type="text/markdown" href="{siteConfig.url}/privacy.md" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content="{siteConfig.url}/privacy" />
	<meta property="og:type" content="website" />
	<meta property="og:image" content={siteConfig.ogImage.url} />
	<meta property="og:image:width" content={String(siteConfig.ogImage.width)} />
	<meta property="og:image:height" content={String(siteConfig.ogImage.height)} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={siteConfig.ogImage.url} />
</svelte:head>

<DocPage
	active="privacy"
	path="/privacy"
	kicker="PRIVACY"
	heading="Privacy policy"
	lede="zero8.dev is a personal site and blog. It collects as little as it can while still being able to tell whether anything works. This page describes exactly what is collected, why, and how to be rid of it."
>
	<p><em>Last updated: 24 August 2026.</em></p>

	<h2>What is collected</h2>
	<ul>
		<li>
			<strong>Aggregate page analytics.</strong> Cloudflare Web Analytics records page views,
			referrers, country, and coarse device type. It sets no cookie, builds no cross-site profile,
			and does not fingerprint visitors.
		</li>
		<li>
			<strong>Product analytics.</strong> PostHog records anonymous interaction events to show which
			pages and links are actually used. No account, no identity resolution for anonymous visitors.
		</li>
		<li>
			<strong>Server logs.</strong> Cloudflare retains standard edge request logs (IP, user agent,
			path, status) for security and abuse handling on its own schedule.
		</li>
		<li>
			<strong>Email you send.</strong> If you email {siteConfig.email}, that message and address are
			kept in order to reply and to keep a record of the engagement.
		</li>
	</ul>

	<h2>What is not collected</h2>
	<ul>
		<li>No advertising or cross-site tracking cookies.</li>
		<li>No third-party ad networks, data brokers, or audience sales.</li>
		<li>No accounts, passwords, or payment details — the site takes none.</li>
		<li>Nothing you write is sold, rented, or shared for marketing.</li>
	</ul>

	<h2>Why</h2>
	<p>
		The legal basis is legitimate interest: knowing which posts get read, and keeping the site
		available and free of abuse. There is no profiling and no automated decision-making about
		visitors.
	</p>

	<h2>Processors</h2>
	<ul>
		<li><strong>Cloudflare, Inc.</strong> — hosting, CDN, edge security, Web Analytics.</li>
		<li><strong>PostHog, Inc.</strong> — product analytics.</li>
	</ul>
	<p>Both act as processors under contract. No other third party receives visitor data.</p>

	<h2>Retention</h2>
	<p>
		Aggregate analytics are retained on the processors' default schedules — edge logs for days,
		aggregate counts for months. Email correspondence is retained for as long as the business
		relationship and Indian statutory record-keeping require.
	</p>

	<h2>Your rights</h2>
	<p>
		Email <a href="mailto:{siteConfig.email}">{siteConfig.email}</a> to ask what is held about you,
		to correct it, or to have it deleted. Requests are answered within 30 days. There is no login to
		authenticate against, so identity is confirmed from the email address itself.
	</p>

	<h2>Agents and crawlers</h2>
	<p>
		Automated clients are welcome. The crawl policy is at <a href="/robots.txt">/robots.txt</a>, the
		machine-readable site guide at <a href="/llms.txt">/llms.txt</a>, and the public read-only API at
		<a href="/developers">/developers</a>. Requesting those endpoints creates no personal record
		beyond ordinary edge logs.
	</p>

	<h2>Contact</h2>
	<p>
		Data controller: <strong>{company.legalName}</strong> (CIN {company.cin}),
		{company.addressLines.join(', ')}. Email
		<a href="mailto:{siteConfig.email}">{siteConfig.email}</a>.
	</p>
</DocPage>
