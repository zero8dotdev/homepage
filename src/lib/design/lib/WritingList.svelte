<script>
  import PostListItem from './PostListItem.svelte';
  export let kicker = 'from the blog';
  export let title = 'Writing';
  export let sub = "Notes on agent systems, developer tooling, and whatever I'm debugging that week.";
  /** @type {Array<{date: string, title: string, read: string, href: string}>} */
  export let posts = [];
  /** Optional link to the full writing index, rendered below the list. */
  export let viewAllHref = '';
  export let viewAllLabel = 'all writing →';
</script>

<section class="section">
  <p class="kicker">{kicker}</p>
  <h2>{title}</h2>
  {#if sub}<p class="sub">{sub}</p>{/if}
  <ul>
    {#each posts as p}
      <PostListItem date={p.date} title={p.title} read={p.read} href={p.href} />
    {/each}
  </ul>
  {#if viewAllHref}
    <a class="view-all" href={viewAllHref}>{viewAllLabel}</a>
  {/if}
</section>

<style>
  .section {
    margin-top: 72px;
    padding-top: 56px;
    border-top: 1px solid var(--hairline);
  }
  .kicker {
    font-family: var(--font-mono);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--fg-faint);
    margin: 0 0 16px;
  }
  .view-all {
    display: inline-block;
    margin-top: 20px;
    font-family: var(--font-mono);
    font-size: 13px;
    color: var(--fg-muted);
    text-decoration: none;
    transition: color 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .view-all:hover { color: var(--peach-500); }
  h2 {
    font-family: var(--font-sans);
    font-size: clamp(26px, 3.2vw, 36px);
    font-weight: 700;
    letter-spacing: -0.03em;
    line-height: 1.15;
    margin: 0 0 14px;
    color: var(--fg);
  }
  .sub {
    font-size: 16px;
    color: var(--fg-muted);
    line-height: 1.7;
    max-width: 62ch;
    margin: 0 0 32px;
  }
  ul { list-style: none; margin: 0; padding: 0; }
</style>
