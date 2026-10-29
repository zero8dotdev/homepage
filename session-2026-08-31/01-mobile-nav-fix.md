# Mobile hamburger menu — shipped

## The problem

New menu items broke the mobile header: on narrow screens the nav links wrapped onto a
second line instead of collapsing behind a menu.

## What we found

There were two unrelated nav implementations in the codebase:

- `src/lib/components/Header.svelte` + `src/lib/components/MobileNav.svelte` — already had a
  hamburger pattern, but **unused** — not imported by any route.
- `src/lib/design/lib/TopNav.svelte` — the actual site-wide header, used via `HomePage.svelte`
  on home, work, about, contact, developers, and privacy. It had 4 links + a CTA and **zero**
  responsive handling — this is what was actually broken.

## The fix

`src/lib/design/lib/TopNav.svelte`: added a `menuOpen` state, a hamburger `<button>` (three
`<span class="bar">`s that morph into an X via CSS transforms/opacity on `.open`), and a
`.mobile-links` panel that renders all links + the CTA stacked full-width. Below 640px the
`.links` row hides and the toggle shows; above it, unchanged. Closes on link click, on
`Escape` (via `<svelte:window on:keydown>`), or re-toggling the button.

## Verification

Confirmed via claude-in-chrome at ~500px viewport width: hamburger renders, click opens a
full-width stacked menu (writing / work / developers / about / contact), click again closes
it. No console errors. Desktop layout (1400px) unaffected.

## Status

Committed in `6a7cc65` — `fix(nav,homepage): add mobile hamburger menu, even out section rhythm`.
Deployed to production.
