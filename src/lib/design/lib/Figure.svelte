<script lang="ts">
	interface Props {
		src: string;
		alt?: string;
		caption?: string;
		variant?: 'hero' | 'explain';
	}
	let { src, alt = '', caption = '', variant = 'explain' }: Props = $props();
</script>

<figure class={variant === 'hero' ? 'bv-hero-fig' : 'bv-explain'}>
	<div class="bv-img-stub bv-img-stub-{variant}">
		<img {src} {alt} loading="lazy" />
	</div>
	{#if caption}<figcaption class="bv-fig-caption">{caption}</figcaption>{/if}
</figure>

<style>
	.bv-hero-fig { margin: 0; }
	.bv-explain { margin: var(--s-7) 0; }
	.bv-img-stub {
		width: 100%;
		overflow: hidden;
	}
	.bv-img-stub img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.bv-img-stub-hero {
		aspect-ratio: 1000 / 480;
		border: 1px solid var(--hairline);
	}
	.bv-img-stub-explain {
		aspect-ratio: 720 / 320;
		border: 1px solid var(--hairline);
		background: var(--bg-sunk);
	}
	.bv-fig-caption {
		font-family: var(--font-mono);
		font-size: 12.5px;
		color: var(--fg-muted);
		margin-top: var(--s-4);
		max-width: 70ch;
		line-height: var(--lh-base);
	}
</style>
