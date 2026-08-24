<script>
  import TopNav from './TopNav.svelte';
  import Footer from './Footer.svelte';
  import Kicker from './Kicker.svelte';

  export let active = '';
  export let kicker = '';
  export let heading = '';
  export let lede = '';
  /** Canonical path, used to advertise the Markdown twin of this page. */
  export let path = '/';
</script>

<div class="page">
  <TopNav {active} />
  <main id="main" class="column">
    {#if kicker}<Kicker accent>{kicker}</Kicker>{/if}
    <h1>{heading}</h1>
    {#if lede}<p class="lede">{lede}</p>{/if}
    <div class="prose">
      <slot />
    </div>
    <p class="agent-note">
      Reading this as a machine? The same page is available as Markdown at
      <a href="{path}.md">{path}.md</a>, or from this URL with
      <code>Accept: text/markdown</code>. Full site guide:
      <a href="/llms.txt">/llms.txt</a> · API: <a href="/developers">/developers</a>
    </p>
  </main>
  <Footer />
</div>

<style>
  .page { background: var(--bg); color: var(--fg); font-family: var(--font-body); flex: 1; display: flex; flex-direction: column; }
  .column {
    width: 100%;
    max-width: var(--content-width);
    margin: 0 auto;
    padding: 80px 32px 64px;
    flex: 1;
  }
  h1 {
    font-family: var(--font-sans);
    font-size: clamp(36px, 5vw, 52px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: var(--lh-tight);
    color: var(--fg);
    margin: var(--s-5) 0 var(--s-5);
  }
  .lede {
    font-size: 17px;
    color: var(--fg-muted);
    line-height: 1.7;
    margin: 0 0 var(--s-8);
  }
  .prose :global(h2) {
    font-family: var(--font-sans);
    font-size: 22px;
    font-weight: 600;
    letter-spacing: -0.02em;
    color: var(--fg);
    margin: var(--s-8) 0 var(--s-4);
  }
  .prose :global(h3) {
    font-family: var(--font-sans);
    font-size: 16px;
    font-weight: 600;
    color: var(--fg);
    margin: var(--s-6) 0 var(--s-3);
  }
  .prose :global(p) { font-size: 16px; color: var(--fg-muted); line-height: 1.75; margin: 0 0 var(--s-4); }
  .prose :global(ul), .prose :global(ol) { margin: 0 0 var(--s-5); padding-left: 20px; }
  .prose :global(li) { font-size: 16px; color: var(--fg-muted); line-height: 1.75; margin-bottom: var(--s-2); }
  .prose :global(a) { color: var(--fg); text-decoration: underline; text-decoration-color: var(--hairline); text-underline-offset: 3px; }
  .prose :global(a:hover) { color: var(--peach-500); text-decoration-color: var(--peach-500); }
  .prose :global(strong) { color: var(--fg); font-weight: 600; }
  .prose :global(code) {
    font-family: var(--font-mono);
    font-size: 13px;
    background: var(--surface, rgba(128,128,128,0.12));
    padding: 2px 5px;
    border-radius: 4px;
  }
  .prose :global(pre) {
    font-family: var(--font-mono);
    font-size: 13px;
    line-height: 1.7;
    background: var(--surface, rgba(128,128,128,0.12));
    padding: 16px;
    border-radius: 8px;
    overflow-x: auto;
    margin: 0 0 var(--s-5);
  }
  .prose :global(pre code) { background: none; padding: 0; }
  .prose :global(table) { width: 100%; border-collapse: collapse; margin: 0 0 var(--s-6); font-size: 14px; display: block; overflow-x: auto; }
  .prose :global(th), .prose :global(td) { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--hairline); color: var(--fg-muted); }
  .prose :global(th) { color: var(--fg); font-weight: 600; font-family: var(--font-mono); font-size: 12px; letter-spacing: 0.02em; }
  .prose :global(dl) { border-top: 1px solid var(--hairline); margin: 0 0 var(--s-6); }
  .prose :global(dl > div) { display: grid; grid-template-columns: 180px 1fr; gap: var(--s-4); padding: var(--s-4) 0; border-bottom: 1px solid var(--hairline); }
  .prose :global(dt) { font-family: var(--font-mono); font-size: 12px; color: var(--fg-faint); }
  .prose :global(dd) { margin: 0; font-size: 15px; color: var(--fg); line-height: 1.6; }

  .agent-note {
    margin: var(--s-9) 0 0;
    padding-top: var(--s-5);
    border-top: 1px solid var(--hairline);
    font-family: var(--font-mono);
    font-size: 12px;
    line-height: 1.8;
    color: var(--fg-faint);
  }
  .agent-note a { color: var(--fg-muted); }
  .agent-note code { font-size: 11.5px; }

  @media (max-width: 560px) {
    .column { padding: var(--s-7) var(--s-5) var(--s-8); }
    h1 { font-size: 30px; }
    .prose :global(dl > div) { grid-template-columns: 1fr; gap: var(--s-2); }
  }
</style>
