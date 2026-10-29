<script>
  import Logo from './Logo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import { company } from '$lib/data/site';
  /** @type {Array<{href: string, label: string}>} */
  export let links = [
    { href: 'https://github.com/ashu17706', label: 'github' },
    { href: 'https://x.com/zero8dotdev', label: 'twitter' },
    { href: '/developers', label: 'api docs' },
    { href: '/openapi.json', label: 'openapi' },
    { href: '/llms.txt', label: 'llms.txt' },
    { href: '/feed.xml', label: 'rss' },
    { href: 'mailto:hello@zero8.dev?subject=subscribe&body=Add%20me%20to%20the%20list.', label: 'posts by email' },
    { href: '/privacy', label: 'privacy' },
    { href: 'mailto:hello@zero8.dev', label: 'email' },
  ];
</script>

<footer class="footer-outer">
  <div class="footer">
    <div class="row">
      <Logo size={20} />
      <span class="word">zero8.dev</span>
    </div>
    <span class="legal-note">Contracts executed via <a href="/legal">{company.legalName}</a></span>
    <div class="links">
      {#each links as l}<a href={l.href}>{l.label}</a>{/each}
      <span class="divider">|</span>
      <ThemeToggle />
    </div>
  </div>
</footer>

<style>
  .footer-outer {
    border-top: 1px solid var(--hairline);
    width: 100%;
  }
  .footer {
    max-width: var(--wide-width);
    margin: 0 auto;
    padding: 32px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
  }
  .row { display: flex; align-items: center; gap: 10px; }
  .word { font-family: var(--font-sans); font-weight: 600; font-size: 13px; color: var(--fg); }
  .links { display: flex; align-items: center; gap: 18px; font-family: var(--font-mono); font-size: 12px; flex-wrap: wrap; }
  .links a { color: var(--fg-muted); text-decoration: none; }
  .links a:hover { color: var(--peach-500); }
  .divider { color: var(--fg-faint); user-select: none; }

  .legal-note {
    font-family: var(--font-mono);
    font-size: 11px;
    color: var(--fg-faint);
  }
  .legal-note a {
    color: var(--fg-faint);
    text-decoration: underline;
    text-underline-offset: 2px;
  }
  .legal-note a:hover { color: var(--peach-500); }

  @media (max-width: 640px) {
    .footer { padding: 24px 20px; }
  }
</style>
