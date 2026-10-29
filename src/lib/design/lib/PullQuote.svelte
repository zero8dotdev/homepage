<script lang="ts">
	interface Props {
		cite?: string;
		children: import('svelte').Snippet;
	}
	let { cite = '', children }: Props = $props();
</script>

<blockquote class="bv-quote">
	<p>{@render children()}</p>
	{#if cite}<footer>— {cite}</footer>{/if}
</blockquote>

<style>
	.bv-quote {
		margin: var(--s-7) 0;
		padding: 0;
		border: 0;
	}
	.bv-quote p {
		font-family: var(--font-sans);
		font-size: 28px;
		line-height: var(--lh-snug);
		font-weight: 400;
		color: var(--fg-strong);
		margin: 0 0 var(--s-4);
		max-width: 22ch;
		letter-spacing: -0.02em;
		position: relative;
		padding-left: var(--s-6);
		border-left: 3px solid var(--accent);
	}
	.bv-quote footer {
		font-family: var(--font-mono);
		font-size: 12.5px;
		color: var(--fg-muted);
		padding-left: var(--s-6);
	}
</style>
