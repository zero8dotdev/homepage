<script>
  import Logo from './Logo.svelte';
  /** @type {Array<{href: string, label: string}>} */
  export let links = [
    { href: '/blog', label: 'writing' },
    { href: '/work', label: 'work' },
    { href: '/developers', label: 'developers' },
    { href: '/about', label: 'about' },
  ];
  export let active = 'writing';
  export let ctaHref = '/contact';
  export let ctaLabel = 'contact';

  let menuOpen = false;

  function closeMenu() {
    menuOpen = false;
  }

  /** @param {KeyboardEvent} e */
  function handleKey(e) {
    if (e.key === 'Escape') closeMenu();
  }
</script>

<svelte:window on:keydown={handleKey} />

<nav class="nav" aria-label="Main">
  <a href="/" class="brand" on:click={closeMenu}>
    <Logo size={28} />
    <span class="word">zero8<span class="dim">.dev</span></span>
  </a>
  <div class="links">
    {#each links as l}
      <a href={l.href} class:active={l.label === active || l.href === active}>{l.label}</a>
    {/each}
    <a href={ctaHref} class="cta">{ctaLabel}</a>
  </div>
  <button
    class="menu-toggle"
    aria-label={menuOpen ? 'Close menu' : 'Open menu'}
    aria-expanded={menuOpen}
    on:click={() => (menuOpen = !menuOpen)}
  >
    <span class="bar" class:open={menuOpen}></span>
    <span class="bar" class:open={menuOpen}></span>
    <span class="bar" class:open={menuOpen}></span>
  </button>
  {#if menuOpen}
    <div class="mobile-links">
      {#each links as l}
        <a href={l.href} class:active={l.label === active || l.href === active} on:click={closeMenu}>{l.label}</a>
      {/each}
      <a href={ctaHref} class="cta" on:click={closeMenu}>{ctaLabel}</a>
    </div>
  {/if}
</nav>

<style>
  .nav {
    display: flex; align-items: center; gap: 14px;
    flex-wrap: wrap;
    padding: 24px 32px;
    border-bottom: 1px solid var(--hairline);
    background: var(--bg);
  }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--fg); }
  .word { font-family: var(--font-sans); font-weight: 600; font-size: 15px; letter-spacing: -0.02em; }
  .dim { color: var(--fg-faint); font-weight: 400; }
  .links { display: flex; gap: 22px; margin-left: auto; font-family: var(--font-mono); font-size: 13px; }
  .links a { color: var(--fg-muted); text-decoration: none; transition: color 200ms cubic-bezier(0.2, 0.8, 0.2, 1); }
  .links a.active { color: var(--peach-500); }
  .links a:hover { color: var(--peach-500); }
  .links .cta { color: var(--fg); }
  .links .cta:hover { color: var(--peach-500); }

  .menu-toggle {
    display: none;
    margin-left: auto;
    background: transparent;
    border: none;
    padding: 8px;
    cursor: pointer;
    flex-direction: column;
    gap: 5px;
  }
  .bar {
    display: block;
    width: 20px;
    height: 1.5px;
    background: var(--fg);
    transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 200ms ease;
  }
  .bar.open:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
  .bar.open:nth-child(2) { opacity: 0; }
  .bar.open:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

  .mobile-links {
    display: none;
    flex-direction: column;
    width: 100%;
    padding-top: 8px;
    background: var(--bg);
    font-family: var(--font-mono);
    font-size: 14px;
  }
  .mobile-links a {
    color: var(--fg-muted);
    text-decoration: none;
    padding: 12px 0;
    border-bottom: 1px solid var(--hairline);
  }
  .mobile-links a:last-child { border-bottom: none; }
  .mobile-links a.active { color: var(--peach-500); }
  .mobile-links .cta { color: var(--fg); }

  @media (max-width: 640px) {
    .nav { padding: 20px; }
    .links { display: none; }
    .menu-toggle { display: flex; }
    .mobile-links { display: flex; }
  }
</style>
