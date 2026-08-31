<script>
  import ProjectListItem from './ProjectListItem.svelte';
  export let kicker = 'selected projects';
  export let title = 'Work';
  export let sub = "Projects I've taken from concept through production.";
  /** @type {Array<{status: 'live' | 'wip', name: string, tags: string, desc: string, href?: string | null, badge?: string}>} */
  export let projects = [];
</script>

<section class="section" id="work">
  <p class="kicker">{kicker}</p>
  <h2>{title}</h2>
  {#if sub}<p class="sub">{sub}</p>{/if}
  <ul>
    {#each projects as p}
      <ProjectListItem status={p.status} name={p.name} tags={p.tags} desc={p.desc} href={p.href} badge={p.badge} />
    {/each}
  </ul>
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
