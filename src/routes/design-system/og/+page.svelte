<script lang="ts">
	import { TopNav, Footer, Kicker } from '$lib/design/lib';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const themes = ['dark', 'light'] as const;
	let selectedTheme = $state<(typeof themes)[number]>('dark');
</script>

<svelte:head>
	<title>OG cards · design system</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<TopNav active="" />

<main id="main" class="ds-og">
	<header class="ds-head">
		<Kicker accent>DESIGN SYSTEM · OG CARDS</Kicker>
		<h1 class="ds-title">Social card QA</h1>
		<p class="ds-lede">
			The site uses two pipelines for OG imagery. <strong>PNGs</strong> are generated at build
			time (<code>pnpm generate:og</code> — satori + resvg with embedded Onest + Geist Mono) into
			<code>static/og/</code>; they power the <code>og:image</code> meta tag on every shareable
			URL, because social crawlers refuse SVG. <strong>SVGs</strong> are rendered per request by
			<code>/og/blog/[slug]?theme=dark|light</code> for in-browser use.
		</p>
	</header>

	<section class="ds-section">
		<h2 class="ds-section-label">Site surfaces · static/og/ (1200 × 630 PNG)</h2>
		<div class="ds-grid">
			{#each ['home', 'writing', 'work'] as surface (surface)}
				<div class="ds-card-wrap">
					<a href={`/og/${surface}.png`} target="_blank" rel="noopener">
						<img
							src={`/og/${surface}.png`}
							alt={`${surface} OG card`}
							loading="lazy"
							style="width: 100%; aspect-ratio: 1200 / 630;"
						/>
					</a>
					<p class="ds-card-caption">{surface}.png</p>
				</div>
			{/each}
		</div>
	</section>

	<section class="ds-section">
		<h2 class="ds-section-label">Posts · static/og/blog/ ({data.posts.length})</h2>
		<div class="ds-grid">
			{#each data.posts as p (p.slug)}
				<div class="ds-card-wrap">
					<a href={`/og/blog/${p.slug}.png`} target="_blank" rel="noopener">
						<img
							src={`/og/blog/${p.slug}.png`}
							alt={p.title}
							loading="lazy"
							style="width: 100%; aspect-ratio: 1200 / 630;"
						/>
					</a>
					<p class="ds-card-caption">blog/{p.slug}.png</p>
				</div>
			{/each}
		</div>
	</section>

	<section class="ds-section">
		<h2 class="ds-section-label">Tags · static/og/blog/tag/ ({data.tags.length})</h2>
		<div class="ds-grid">
			{#each data.tags as t (t.tag)}
				<div class="ds-card-wrap">
					<a href={`/og/blog/tag/${t.tag}.png`} target="_blank" rel="noopener">
						<img
							src={`/og/blog/tag/${t.tag}.png`}
							alt={`Tag: ${t.tag}`}
							loading="lazy"
							style="width: 100%; aspect-ratio: 1200 / 630;"
						/>
					</a>
					<p class="ds-card-caption">
						blog/tag/{t.tag}.png · {t.count} {t.count === 1 ? 'post' : 'posts'}
					</p>
				</div>
			{/each}
		</div>
	</section>

	<section class="ds-section">
		<h2 class="ds-section-label">Runtime SVGs · /og/blog/[slug]</h2>
		<div class="ds-controls">
			<div class="ds-control">
				<span class="ds-control-label">THEME</span>
				{#each themes as t (t)}
					<button class="ds-chip" class:on={selectedTheme === t} onclick={() => (selectedTheme = t)}
						>{t}</button
					>
				{/each}
			</div>
		</div>

		<div class="ds-grid">
			{#each data.posts as p (p.slug)}
				<div class="ds-card-wrap">
					<a href={`/og/blog/${p.slug}?theme=${selectedTheme}`} target="_blank" rel="noopener">
						<img
							src={`/og/blog/${p.slug}?theme=${selectedTheme}`}
							alt={p.title}
							loading="lazy"
							style="width: 100%; aspect-ratio: 1200 / 630;"
						/>
					</a>
					<p class="ds-card-caption">{p.slug} · {selectedTheme}</p>
				</div>
			{/each}
		</div>
	</section>
</main>

<Footer />

<style>
	.ds-og {
		max-width: var(--wide-width);
		margin: 0 auto;
		padding: 64px 32px 80px;
		width: 100%;
	}
	.ds-head {
		margin-bottom: var(--s-8);
	}
	.ds-title {
		font-size: clamp(26px, 3.2vw, 36px);
		font-weight: 700;
		letter-spacing: -0.03em;
		color: var(--fg-strong);
		margin: var(--s-4) 0;
	}
	.ds-lede {
		font-size: 16px;
		line-height: var(--lh-base);
		color: var(--fg-muted);
		margin: 0;
		max-width: 80ch;
	}
	.ds-lede code {
		font-family: var(--font-mono);
		font-size: 13px;
		background: var(--bg-raised);
		padding: 2px 6px;
		border-radius: var(--r-1);
		border: 1px solid var(--hairline);
	}
	.ds-controls {
		display: flex;
		gap: var(--s-6);
		flex-wrap: wrap;
		margin-bottom: var(--s-5);
	}
	.ds-control {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.ds-control-label {
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.08em;
		color: var(--fg-faint);
		margin-right: var(--s-1);
	}
	.ds-chip {
		font-family: var(--font-mono);
		font-size: 12px;
		padding: var(--s-2) var(--s-4);
		border-radius: var(--r-pill);
		background: transparent;
		border: 1px solid var(--hairline-strong);
		color: var(--fg-muted);
		cursor: pointer;
		transition: all var(--dur-fast) var(--ease);
	}
	.ds-chip:hover {
		border-color: var(--accent);
		color: var(--accent);
	}
	.ds-chip.on {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--bg);
		font-weight: 600;
	}
	.ds-section {
		margin-top: 72px;
		padding-top: 56px;
		border-top: 1px solid var(--hairline);
	}
	.ds-section-label {
		font-family: var(--font-mono);
		font-size: 13px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--fg-muted);
		margin: 0 0 var(--s-5);
		font-weight: 400;
	}
	.ds-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
		gap: var(--s-6);
	}
	.ds-card-wrap a {
		display: block;
		text-decoration: none;
		border: 1px solid var(--hairline);
		transition: border-color var(--dur-fast) ease;
	}
	.ds-card-wrap a:hover {
		border-color: var(--accent);
	}
	.ds-card-wrap img {
		display: block;
		width: 100%;
		background: var(--bg-raised);
	}
	.ds-card-caption {
		font-family: var(--font-mono);
		font-size: 12px;
		color: var(--fg-muted);
		margin: var(--s-2) 0 0;
	}

	@media (max-width: 900px) {
		.ds-grid {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 640px) {
		.ds-og {
			padding: 48px 20px 64px;
		}
	}
</style>
