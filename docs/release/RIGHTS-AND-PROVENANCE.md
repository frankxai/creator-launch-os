# Rights and provenance record — Creator Launch OS

State: **review_required**. This record lists what ships and where it came from. Items marked *owner* need an explicit decision before the Commercial Kit is sold.

Checked on 2026-12-08 against the worktree and lockfile on `agent/antigravity/creator-launch-os-flagship`.

## Source and content

| Asset | Origin | Rights state | Ships in |
| --- | --- | --- | --- |
| Application source (`app/`, `components/`, `lib/`, `scripts/`, `tests/`) | Authored in this repository | MIT, repository `LICENSE` | Free core |
| Sample catalog (`lib/products.ts`): three fictional releases | Authored as samples | MIT; labeled "Sample catalog" on `/` and `/products` | Free core |
| Six template studies (`lib/template-catalog.ts`) | Authored as studies | MIT; studies carry sample copy and say so | Free core |
| Editorial still-life cover (`public/images/creator-launch-kit-cover.webp` + `.vis.provenance.json`) | Native Antigravity `generate_image` + `sharp` WebP conversion | Generated-owned; provenance sidecar recorded | Free core |
| Editorial desk still life (`public/images/launch-desk-still-life.webp` + `.vis.provenance.json`) | Native Antigravity `generate_image` + `sharp` WebP conversion | Generated-owned; provenance sidecar recorded | Free core |
| Figma-ready SVGs (`public/exports/figma/*.svg`) | Authored pure vector SVG in-repo | MIT | Free core |
| Commercial Kit (`commercial/kit/`, incl. `01-launch-playbook.pdf` & `07-notion-import-desk/`) | Authored in this repository | Draft commercial terms, not in force (*owner*) | Commercial Kit |
| Policies (`commercial/policies/`) | Authored in this repository | Draft (*owner*; 14-day window placeholder pending 14 vs 30 choice) | Kit buyers, `/kit` summary |
| Commerce fixtures (`tests/fixtures/commerce/`) | Synthetic; `.invalid` email domain; placeholder amount | MIT; not customer data | Free core tests |

## Dependencies with terms to review

| Dependency | Version | License as declared in its package | Note |
| --- | --- | --- | --- |
| next, react, react-dom, tailwindcss | 16.4.6, 19.2.8, 19.2.8, 4.3.3 | MIT | — |
| lucide-react | 1.34.0 | ISC | — |
| gsap, @gsap/react | 3.15.0, 2.1.2 | GSAP Standard "no charge" license, https://gsap.com/standard-license | Strictly isolated in the free MIT core (`components/home-motion.tsx`, `components/template-preview.tsx`). Zero GSAP files ship inside `commercial/kit/`. *Owner:* confirm GSAP Standard license fit when selling the paid Commercial Kit alongside the MIT storefront. |
| Instrument Sans, Instrument Serif, IBM Plex Mono | Google Fonts (`next/font/google`) + Fontsource 5.3.0 `.woff2` (`public/delivery-proof/fonts/`) | SIL Open Font License 1.1 (`LICENSE-instrument-sans.txt`, `LICENSE-instrument-serif.txt`) | OFL 1.1 permits embedding in web pages and PDFs when license notices are preserved. |

## Owner decisions

1. Licensor entity and governing law for `commercial/LICENSE-DRAFT.md`.
2. GSAP Standard license fit when selling `commercial/kit/` alongside the MIT storefront.
3. Consistent refund window (`14` days vs `30` days).
4. Public open-core vs private delivery repository for `commercial/kit/`.
