# Homepage section rhythm — shipped

## The problem

"The divide between homepage sections is not even, and for each heading we are not adding a
correct sub heading."

## What we found

The homepage (`src/routes/+page.svelte`) runs: Hero → About → Work → Services → Writing →
Contact. Only the inline **Services** and **Contact** sections had a kicker (eyebrow) +
subheading + top-divider treatment. **About**, **Work**, and **Writing** — the three shared
components `AboutBlock.svelte` / `ProjectList.svelte` / `WritingList.svelte` — had a bare
22px `<h2>` with no kicker, no subheading, and no divider, and only a flat 72px
`margin-bottom`.

Working out the actual spacing chain exposed the real bug, not just an aesthetic mismatch:

| Transition | Gap |
|---|---|
| Hero → About | 64px (Hero's own bottom border/margin) |
| About → Work | 72px, no divider |
| Work → Services | 72 + 72 + 56 = 200px, **with** a divider |
| Services → Writing | **0px** — Services had no bottom margin, Writing had no top margin |
| Writing → Contact | 72 + 72 + 56 = 200px, **with** a divider |

Services and Writing were visually glued together with no gap and no rule between them, while
other transitions ranged from 0 to 200px. Also, Services' heading was `clamp(26px,3.4vw,38px)`
and Contact's was `clamp(28px,4vw,44px)` — the two "styled" sections didn't even match each
other.

## The fix

Gave every section the same structure and the same divider math:

- `<p class="kicker">` (12px mono, uppercase, `0.08em` tracking, `--fg-faint`) above every heading.
- One consistent heading size everywhere: `clamp(26px, 3.2vw, 36px)`, 700 weight, `-0.03em` tracking.
- An optional one-line `<p class="sub">` under the heading (16px, `--fg-muted`, `max-width: 62ch`).
- Identical divider on every section from Work onward: `margin-top: 72px; padding-top: 56px; border-top: 1px solid var(--hairline)`. About (right after the Hero, which already has its own bottom border) intentionally has no divider of its own — adding a second rule immediately under Hero's would double up.
- Copy added: Work got kicker "selected projects" + sub "Projects I've taken from concept through production." Writing got kicker "from the blog" + sub "Notes on agent systems, developer tooling, and whatever I'm debugging that week." Chose words that don't just restate the `<h2>` next to them (e.g. not "work" kicker next to "Work" heading).

Files touched: `AboutBlock.svelte`, `ProjectList.svelte`, `WritingList.svelte`,
`src/routes/+page.svelte` (inline Services/Contact styles unified to match).

## Verification

Checked in claude-in-chrome at desktop (1400px) width: About shows its new kicker, Work→Services
divider is now evenly spaced, Writing→Contact divider matches. Also checked mobile (~400px):
layout holds, no overflow. No console errors either pass.

## Status

Same commit as the nav fix — `6a7cc65`. Deployed to production.
