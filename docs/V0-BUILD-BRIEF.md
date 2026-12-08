# v0 build brief

Use this brief after importing the repository into v0 (or copy `prompts/v0-territory-b-landing.md`). It is designed for structural iteration while keeping the GenCreator Territory B design system and GSAP motion boundary intact.

## Product

Creator Launch OS is a Next.js 16 App Router storefront and release studio for indie builders and technical creators shipping digital products.

## Design direction

- GenCreator Territory B — new creative publishing: light uncoated paper (`#fbf9f5`), laid paper (`#f4f0e7`), warm charcoal ink (`#221f1b`), hairline rule (`#d5cfc2`), and single spot crimson (`#c8322a`)
- Instrument Serif for editorial headlines; Instrument Sans for reading, product controls, and evidence; IBM Plex Mono for SKUs, hashes, timestamps, and CLI commands
- Sentence case everywhere; zero uppercase display labels
- Strong ruled layouts and real kit specimens instead of identical glass cards or generic SaaS blocks
- No decorative dashboard charts, fake customer logos, fabricated revenue, emojis in UI chrome, or purple-gradient AI styling
- v0 owns static composition and stable `data-*` interaction hooks; the canonical repository owns final GSAP movement
- Motion remains understandable when removed and is fully bypassed under `prefers-reduced-motion`

## Technical boundaries

- Keep pages as Server Components unless interaction requires a Client Component
- Keep the catalog in `lib/products.ts` and offer facts in `offer.facts.json`
- Preserve strict TypeScript and the zero-secret default deployment path
- Never expose provider secrets through `NEXT_PUBLIC_*`
- Hosted checkout URLs and persistent waitlist storage are optional; absent variables must fail closed cleanly (`/kit` shows "Available soon" and waitlist reports `503 storage_unconfigured`)
- Keep loading, empty, error, not-found, metadata, sitemap, robots, and health states working
- Preserve the reviewed `HomeMotion` GSAP boundary (`components/home-motion.tsx`) strictly inside the MIT core; do not add a second animation library or move GSAP into `commercial/kit/`

## First v0 iteration prompt

> Review this imported repository as a senior product designer and Next.js engineer. Preserve the product contract, GenCreator Territory B editorial design system, `HomeMotion` boundary, and existing `data-*` motion hooks. Improve only static hierarchy, responsive composition, component variants, and interaction affordances. Verify `/`, `/proof`, `/kit`, `/products`, `/products/[slug]`, and `/studio` on mobile and desktop. Do not author or replace GSAP code. Do not add features, dependencies, gradients, fake metrics, testimonials, generic glass-card grids, or decorative bubble fields. Return a concise change log and call out any production claim that is not backed by code.

## Canonical motion handoff

After selecting a v0 composition, pull the branch into the canonical repository and review the semantic HTML before adapting selectors. Final movement is authored locally against [`GSAP-SCENE-BRIEF.md`](GSAP-SCENE-BRIEF.md): one signature hero timeline, at most one operating narrative, transforms and opacity only, bounded fine-pointer response, `gsap.matchMedia()` routes, and cleanup through `useGSAP()`.
