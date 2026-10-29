<script lang="ts">
	let { children }: { children: import('svelte').Snippet } = $props();
</script>

<div class="bv-tldr">
	<div class="bv-tldr-label">TL;DR</div>
	<p>{@render children()}</p>
</div>

<style>
	.bv-tldr {
		display: grid;
		grid-template-columns: 88px 1fr;
		gap: var(--s-5);
		padding: var(--s-6) var(--s-6);
		border-left: 2px solid var(--accent);
		background: var(--bg-raised);
		margin: 0 0 var(--s-8);
	}
	.bv-tldr-label {
		font-family: var(--font-mono);
		font-size: 12px;
		letter-spacing: 0.12em;
		color: var(--accent);
		padding-top: var(--s-1);
	}
	.bv-tldr p {
		font-size: 17px;
		line-height: var(--lh-base);
		color: var(--fg);
		margin: 0;
		max-width: 64ch;
	}
	@media (max-width: 640px) {
		.bv-tldr {
			grid-template-columns: 1fr;
			gap: var(--s-3);
			padding: var(--s-5) var(--s-5);
		}
	}
</style>
