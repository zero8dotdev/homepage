<script lang="ts">
	interface Props {
		name?: string;
		avatar?: string;
		bio?: string;
		links?: { label: string; href: string }[];
	}
	let { name = '', avatar = '', bio = '', links = [] }: Props = $props();

	let imgFailed = $state(false);
	const initials = $derived(
		name
			.split(/\s+/)
			.filter(Boolean)
			.slice(0, 2)
			.map((w) => w[0]?.toUpperCase() ?? '')
			.join('')
	);
	const showImage = $derived(!!avatar && !imgFailed);
</script>

<section class="bv-author">
	<div class="bv-author-avatar" class:bv-author-avatar-fallback={!showImage}>
		{#if showImage}
			<img src={avatar} alt={name} onerror={() => (imgFailed = true)} />
		{:else}
			<span class="bv-author-initials" aria-hidden="true">{initials}</span>
		{/if}
	</div>
	<div class="bv-author-meta">
		<div class="bv-author-kicker">WRITTEN BY</div>
		<div class="bv-author-name">{name}</div>
		<p class="bv-author-bio">{bio}</p>
		{#if links.length}
			<div class="bv-author-links">
				{#each links as l}<a href={l.href}>{l.label}</a>{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.bv-author {
		margin: var(--s-9) 0 0;
		padding: var(--s-7) 0;
		border-top: 1px solid var(--hairline);
		border-bottom: 1px solid var(--hairline);
		display: grid;
		grid-template-columns: 96px 1fr;
		gap: var(--s-6);
		align-items: start;
	}
	.bv-author-avatar {
		width: 80px;
		height: 80px;
		border-radius: 50%;
		overflow: hidden;
	}
	.bv-author-avatar img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.bv-author-avatar-fallback {
		background: var(--bg-raised);
		border: 1px solid var(--hairline-strong);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.bv-author-initials {
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: 26px;
		letter-spacing: -0.02em;
		color: var(--accent);
	}
	.bv-author-kicker {
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--fg-faint);
		margin-bottom: var(--s-2);
	}
	.bv-author-name {
		font-family: var(--font-sans);
		font-weight: 700;
		font-size: clamp(20px, 2vw, 24px);
		letter-spacing: -0.02em;
		color: var(--fg-strong);
		margin-bottom: var(--s-3);
	}
	.bv-author-bio {
		font-size: 15.5px;
		line-height: var(--lh-base);
		color: var(--fg);
		margin: 0 0 var(--s-4);
	}
	.bv-author-links {
		display: flex;
		gap: var(--s-5);
		flex-wrap: wrap;
		font-family: var(--font-mono);
		font-size: 13px;
	}
	.bv-author-links a {
		color: var(--accent);
		text-decoration: none;
	}
	.bv-author-links a:hover {
		color: var(--highlight-press);
	}
	@media (max-width: 640px) {
		.bv-author { grid-template-columns: 1fr; }
	}
</style>
