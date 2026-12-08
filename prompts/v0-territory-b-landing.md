# Creator Launch OS — v0 Territory B Landing Prompt

Import `https://github.com/frankxai/creator-launch-os` into v0 (Git Import), then use the prompt below to explore layout variations without breaking the GenCreator Territory B design tokens or GSAP motion boundary.

## Prompt

```text
Review this Next.js 16 App Router repository as a senior editorial product designer and Next.js engineer.

Brand system (GenCreator Territory B — new creative publishing):
- Canvas: light uncoated paper `#fbf9f5` (--paper), laid paper `#f4f0e7` (--paper-laid), deep paper `#eae4d8` (--paper-deep)
- Ink: warm charcoal `#221f1b` (--ink), muted ink `#575148` (--muted), hairline rule `#d5cfc2` (--rule)
- Spot color: crimson `#c8322a` (--signal) / AA text `#9f231d` (--signal-ink), used at most once per object to register edition, source, or state — never as a gradient or broad background
- Typography: Instrument Serif for display and edition headlines, Instrument Sans for UI, reading prose, and controls, and monospace restricted to SKUs, hashes, timestamps, and CLI commands
- Sentence case everywhere. Zero uppercase display labels.

Preserve strictly:
1. All Server Component routes (`/`, `/products`, `/proof`, `/kit`, `/studio`) and `offer.facts.json` as the single source of truth.
2. `HomeMotion` GSAP boundary (`components/home-motion.tsx`) and existing `data-*` hooks (`data-hero-stage`, `data-release-story`, `data-story-panel`, `data-story-step`). Do not author or replace GSAP code or add another animation library.
3. Honest fail-closed commerce and waitlist boundaries: `/kit` shows "Available soon" when `COMMERCE_MODE` is off, and the waitlist never pretends to persist when storage env vars are absent.
4. No dark-mode hero, no neon lime/purple gradients, no indigo accents, no decorative emojis, no fabricated revenue, testimonials, or unverified customer logos.

Task:
Improve visual rhythm, editorial grid pacing, and specimen legibility across `/`, `/proof`, and `/kit` on 1440px desktop and 390px mobile viewports. Return only a concise changelog of layout and accessibility improvements.
```
