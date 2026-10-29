<script lang="ts">
	interface Props {
		kind?: 'thoughts' | 'highlight' | 'note';
		label?: string;
		children: import('svelte').Snippet;
	}
	let { kind = 'note', label = '', children }: Props = $props();
</script>

<aside class="bv-callout bv-callout-{kind}">
	{#if label}<div class="bv-callout-label">{label}</div>{/if}
	<p>{@render children()}</p>
</aside>

<style>
	.bv-callout {
		padding: var(--s-5) var(--s-6);
		margin: var(--s-6) 0;
		background: var(--bg-raised);
		border-left: 3px solid var(--fg-muted);
		font-size: 16.5px;
		line-height: var(--lh-base);
	}
	.bv-callout p {
		margin: 0;
		max-width: 60ch;
		color: var(--fg);
	}
	.bv-callout-label {
		font-family: var(--font-mono);
		font-size: 11.5px;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		margin-bottom: var(--s-3);
		color: var(--fg-muted);
	}

	.bv-callout-thoughts { border-left-color: var(--accent); }
	.bv-callout-thoughts .bv-callout-label { color: var(--accent); }
	.bv-callout-thoughts p { font-style: italic; }

	.bv-callout-highlight {
		border-left-color: var(--highlight);
		background: var(--bg-sunk);
	}
	.bv-callout-highlight .bv-callout-label { color: var(--highlight-press); }
	.bv-callout-highlight p {
		font-size: 18px;
		color: var(--fg-strong);
	}

	.bv-callout-note { border-left-color: var(--fg-muted); }
	.bv-callout-note .bv-callout-label { color: var(--fg-muted); }
</style>
