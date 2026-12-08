# Release readiness — Creator Launch OS, first paid order

SKU `sku_creator_launch_os_v1` · product `product_creator_launch_os` · state `release_candidate` · price `decision_required`
Proof gate: `complete_checkout_delivery_activation_receipt` · Lane: six-gate first-dollar lane for Tier 1 SKUs.

Updated 2026-12-08. **PASS** = evidence in this repository. **GAP** = closed by this slice. **BLOCKED** = needs the owner or an external party; nothing an agent may do.

## Gates

| # | Gate | Status | Evidence | Owner |
| --- | --- | --- | --- | --- |
| 1 | Authority | PASS | `frankxai/creator-launch-os` is canonical. Brand (`brand_gencreator` Territory B), SKU, and canonical URL live in `offer.facts.json`. | FrankX |
| 1a | Go-live approval | BLOCKED | Vercel preview (`creator-launch-os-starlight-intelligence.vercel.app`) is behind Vercel Team SSO (`302`). Production promotion and disabling SSO require owner action. | FrankX |
| 2 | Customer value | GAP → closed | End-to-end path live across `/`, `/proof`, `/kit`, `/products`, and `/studio`. Real 7-Day Launch Playbook PDF (`commercial/kit/01-launch-playbook.pdf`), Notion-importable CSV/Markdown desk (`07-notion-import-desk/`), Figma SVGs (`public/exports/figma/`), v0 prompt (`prompts/v0-territory-b-landing.md`), agent presets (`scripts/launch-agent.mjs`), and ShipFast benchmark (`docs/SHIPFAST-COMPARISON.md`) all built and verified. | Agent (done); FrankX for buyer review |
| 3 | Editorial | PASS (Critic Pass #3: 19/20) | GenCreator Territory B voice (`#fbf9f5`, `#221f1b`, `#c8322a`, Instrument Serif/Sans, sentence case). Independent Critic Pass #3 at `9febbd0` scored `19/20 PASS` (`0` blockers); remaining 1 MAJOR (`verify.py`/`verify.js` custom buyer SKU support) and MINOR items fixed in follow-up commit. | Agent + independent critic |
| 4 | Rights and provenance | GAP → closed; terms BLOCKED | Inventory in `docs/release/RIGHTS-AND-PROVENANCE.md`. Generated still-life assets carry `.vis.provenance.json` sidecars matching disk SHA-256 bytes. GSAP stays strictly in the free MIT core (`commercial/kit/` excludes GSAP). Open: licensor entity/governing law for `commercial/LICENSE-DRAFT.md`, GSAP Standard license fit when sold alongside MIT core, and public vs private kit source. | FrankX (legal) |
| 5 | Commerce, waitlist & fulfillment | Test PASS · Live BLOCKED | `lib/commerce/` fixture loop (`order -> entitlement -> SHA-256 ZIP -> refund -> 410`) passes unit + HTTP rehearsal (`TEST_REHEARSAL_PASSED_NOT_A_SALE`). `lib/waitlist/` 4-field `priceBand` adapter supports Upstash KV & Supabase and fails closed (`503 storage_unconfigured`) when unconfigured or unreachable. Live requires: price lock (`price.amount`), single merchant adapter (`Polar` or `Whop`), Upstash KV / Supabase provisioning, private delivery storage, and one real-card order. | FrankX (decisions + provisioning); agent (merchant adapter once named) |
| 6 | Refund path | Mechanism PASS · Policy BLOCKED | Refund revokes entitlement and delivery token (`410 E_REVOKED`). Draft policy uses consistent `14`-day placeholder window across `offer.facts.json`, `REFUND-POLICY.md`, `/kit`, and templates (`14`-day draft vs `30`-day option flagged to Frank). | FrankX (14-day vs 30-day ruling) |

## Supporting checks

| Check | Status | Evidence |
| --- | --- | --- |
| Free core deploys from a fresh clone | PASS | `pnpm install --frozen-lockfile && pnpm verify` with zero environment variables |
| Single set of facts | PASS | `offer.facts.json`; `pnpm check:offer` and `node scripts/launch-agent.mjs verify-offer offer.facts.json` |
| Paid contents packaged | PASS | `commercial/kit/kit.manifest.json` (17 files incl. `01-launch-playbook.pdf` and `07-notion-import-desk/`); `pnpm package:kit` excludes MIT core overlap |
| Persistent waitlist adapter | Test PASS · Unprovisioned 503 | `tests/waitlist.test.mjs` verifies Upstash KV, Supabase, test mode, fail-closed `503`, and network-timeout fail-closed `503` |
| UI & accessibility evidence | PASS | Playwright desktop (1440/1280), tablet (768), and mobile (390/375/320) checks + Axe WCAG 2a/2aa/21aa across `/`, `/proof`, `/kit`, `/products`, `/products/[slug]`, `/studio`, `/checkout/[slug]`, `/studio/templates`, and `/delivery-proof/index.html`; keyboard focus & reduced motion verified |

## Owner decisions required before paid go-live

1. **Public preview SSO:** Disable Vercel Deployment Protection / SSO for the public preview of `creator-launch-os` so anonymous visitors can reach `/`, `/proof`, and `/kit`.
2. **Waitlist storage provisioning:** Add `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`) to Vercel env vars so `/api/waitlist` persists real signals.
3. **Lock price & currency (`dec_price_creator_launch_os`):** After collecting waitlist `priceBand` evidence, set `price.state: "locked"` and `price.amount` in `offer.facts.json`.
4. **Pick one merchant rail:** Choose Polar (estate primary digital-goods MoR) or Whop so the live webhook adapter can be added cleanly.
5. **Resolve refund window:** Ratify `14`-day (current draft in `offer.facts.json` and `REFUND-POLICY.md`) vs `30`-day.
6. **Confirm Gate 4 legal items:** Licensor entity (`Starlight Intelligence` eenmanszaak), GSAP Standard license boundary for the MIT core alongside a paid kit, and public open-core vs private delivery repo.
7. **Authorize one real-card order** on preview: buy, open SHA-256 delivery, refund, reconcile to net zero.
