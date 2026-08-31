<script>
  export let kicker = 'about';
  export let title = "What I'm working on";
</script>

<section class="section">
  <p class="kicker">{kicker}</p>
  <h2>{title}</h2>
  <slot />
</section>

<style>
  .section { margin: 0; }
  .kicker {
    font-family: var(--font-mono);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--fg-faint);
    margin: 0 0 16px;
  }
  h2 {
    font-family: var(--font-sans);
    font-size: clamp(26px, 3.2vw, 36px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.15;
    margin: 0 0 24px;
    color: var(--fg);
  }
  .section :global(p) {
    font-size: 16px;
    line-height: 1.65;
    color: var(--fg);
    margin: 0 0 18px;
    max-width: none;
  }
  .section :global(.peach) { color: var(--peach-500); }
</style>
