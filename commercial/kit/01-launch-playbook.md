# 7-Day Launch Playbook: from fresh clone to verified first order

> Edition: Commercial Kit `01` · SKU `sku_creator_launch_os_v1` · Version `1.1.0`
> Rule: each day ends with concrete evidence you can verify before moving to the next.

---

## Day 1 — Deploy the free MIT core untouched

Verify the foundation before changing a single word of copy or configuring any secret.

1. Clone the repository and install dependencies with the committed lockfile:
   `git clone https://github.com/frankxai/creator-launch-os && cd creator-launch-os`
   `pnpm install --frozen-lockfile`
2. Run the full local verification suite with zero environment variables set:
   `pnpm verify`
   This executes `next typegen && tsc --noEmit`, `eslint .`, `node --test tests/*.test.mjs`, and `next build`.
3. Deploy the untouched checkout to a preview environment with zero secrets.
4. Confirm the fail-closed posture:
   - `/`, `/products`, `/proof`, `/kit`, `/studio`, and `/api/health` return `200`.
   - `/kit` displays `"Available soon"` and renders no live buy control.
   - `POST /api/commerce/webhook` and `GET /api/commerce/delivery` return `503` (`available_soon`).

**Day 1 exit evidence:** green `pnpm verify` run and a zero-secret preview URL that refuses live commerce cleanly.

---

## Day 2 — Lock one canonical set of product facts

Never repeat prices, SKU IDs, promises, or refund windows by hand across five files.

1. Copy `02-manifest-pack/offer.facts.template.json` into your project root as `offer.facts.json` (or edit the existing `offer.facts.json`).
2. Fill in your `product_id`, `sku_id`, `brand_id`, `title`, `version`, `promise`, `core.includes`, `kit.includes`, `kit.excludes`, `support.free_core_channel`, and `canonical_offer_url`.
3. Leave `price.state` as `"decision_required"` and `price.amount` as `null` until you gather waitlist price-band evidence or explicitly set a launch price.
4. Align `product.manifest.yaml` and `marketplace.listing.yaml` (using the templates in `02-manifest-pack/`).
5. Run `pnpm check:offer` (`node scripts/check-offer-facts.mjs`) and `node scripts/launch-agent.mjs verify-offer offer.facts.json`. Both fail loudly if any manifest disagrees with `offer.facts.json`.

**Day 2 exit evidence:** `pnpm check:offer` prints `Offer facts agree across product, listing, template and package manifests`.

---

## Day 3 — Replace the sample catalog and pass the editorial review

Sample releases exist so you can inspect density before writing your own copy. Replace every sample before sending traffic.

1. Edit `lib/products.ts` to replace the three sample releases (`systems-field-guide`, `launch-week-console`, `studio-notes`) with your real SKUs, formats, deliverable lists, and outcomes.
2. Update `lib/site.ts` with your brand name and canonical `NEXT_PUBLIC_SITE_URL`. Set `NEXT_PUBLIC_CONTACT_EMAIL` only if a real monitored inbox exists.
3. Audit every headline, button label, and product description:
   - Keep natural sentence case across public copy.
   - Remove vague adjectives, unverifiable earnings claims, and generic software hype.
   - Pair every product claim with the specific file, route, or receipt that backs it.
4. Run `pnpm verify` to verify TypeScript, contract tests, and static page generation for every product route.

**Day 3 exit evidence:** zero sample labels remain on live catalog items, and `pnpm verify` passes after your edits.

---

## Day 4 — Collect price-band demand and close four owner decisions

Do not guess pricing in isolation or leave checkout policy split across conflicting documents.

1. Configure durable waitlist storage on your deployment using either:
   - **Upstash / Vercel KV REST:** `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_URL` + `KV_REST_API_TOKEN`), or
   - **Supabase:** `SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY` with the `waitlist_signals` table documented in `.env.example`.
2. Let `/kit` capture the four-field waitlist signal (`email`, `priceBand`, `role`, `reason`) until you have real buyer responses—without inventing counts or exposing raw emails in logs or public endpoints.
3. Decide four blocking items in one sitting and record them in `docs/release/READINESS.md`:

| Decision | Why it blocks live sales |
| --- | --- |
| Locked price & currency | Checkout cannot open or validate amounts without `price.state: "locked"` |
| Single merchant adapter | Webhook signature validation, tax handling, and refund APIs belong to one chosen rail |
| Private delivery storage | Paid ZIPs and PDFs require private object storage served only behind signed tokens |
| Support inbox & refund window | Buyer receipts and `REFUND-POLICY.md` must match one approved refund window (for example, 14 or 30 days) |

4. Sync `commercial/policies/REFUND-POLICY.md`, `commercial/policies/SUPPORT-POLICY.md`, and `offer.facts.json`, then run `pnpm check:offer`.

**Day 4 exit evidence:** persistent waitlist verified against real storage (`GET /api/waitlist` reports `configured: true`), and all four owner decisions recorded.

---

## Day 5 — Package your kit and rehearse the full HMAC loop locally

Prove the complete `order.paid → entitlement_granted → delivery_opened → order.refunded → entitlement_revoked` cycle before touching a real payment processor.

1. Package your kit cleanly from a committed revision:
   `pnpm package:kit`
   Inspect `dist/kit/<stem>/receipt.json` and note `source.revision` and `artifact.sha256`.
2. Build the production server and start it in sandboxed test mode on loopback (`COMMERCE_MODE=test` is refused if `VERCEL_ENV=production`):
   `pnpm build`
   `COMMERCE_MODE=test COMMERCE_MERCHANT=fixture COMMERCE_WEBHOOK_SECRET=<32+ chars> COMMERCE_DELIVERY_SECRET=<32+ chars> COMMERCE_TEST_KIT_REVISION=<40-hex> COMMERCE_TEST_KIT_SHA256=<64-hex> pnpm start`
3. Run the automated rehearsal from a second terminal:
   `COMMERCE_WEBHOOK_SECRET=<same> COMMERCE_TEST_KIT_SHA256=<same> pnpm commerce:rehearse http://127.0.0.1:3000`
4. Verify every step in the printed receipt:
   - `order.paid` returns `200` and issues a signed delivery token.
   - Replay of the same event ID returns `200` with `outcome: "duplicate"`.
   - `GET /api/commerce/delivery?download=1` returns the exact SHA-256 matching ZIP bytes.
   - `order.refunded` revokes the entitlement.
   - Repeating the delivery request returns `410 E_REVOKED`.
   - A forged signature returns `401 E_SIGNATURE`.

**Day 5 exit evidence:** saved JSON receipt stamped `TEST_REHEARSAL_PASSED_NOT_A_SALE` with zero mismatched digests.

---

## Day 6 — Wire telemetry, delivery verification, and agent checks

Give both human buyers and coding agents a deterministic way to verify what arrived and measure what actually activated.

1. Treat `delivery_opened` as your primary activation event—not landing page views or checkout clicks.
2. Validate your telemetry event stream against `06-funnel-telemetry.schema.json`:
   `node scripts/launch-agent.mjs verify-telemetry <your-events.jsonl>`
   Keep `test: true` events isolated from production revenue totals.
3. Ship `public/delivery-proof/verification-skill.zip` and the `/delivery-proof/index.html` workbench alongside your release receipt so any buyer or coding agent can verify downloaded archive bytes offline after unzipping `verification-skill.zip`:
   `python3 verify-creator-delivery/verify.py receipt.json artifact.zip`
4. Optionally import `07-notion-import-desk/` into Notion (`Import → Markdown & CSV`) to track SKUs, launch checks, and monthly order reconciliation without building a custom admin portal.

**Day 6 exit evidence:** passing `verify-telemetry` and `verify-delivery` outputs recorded against your packaged release ZIP.

---

## Day 7 — Run one real-card order, refund it, and open checkout

Only one complete real-card order and refund proves readiness before opening checkout.

1. Wire your chosen merchant adapter in `lib/commerce/config.ts` using its current official webhook signature specification, backed by a durable database (`CommerceStore`) instead of `createMemoryStore()`.
2. Deploy to a staging or preview URL with `COMMERCE_MODE=live`, `price.state: "locked"`, and your hosted `NEXT_PUBLIC_KIT_CHECKOUT_URL`.
3. Execute one real purchase using a real payment card:
   - Confirm the webhook creates the order and entitlement.
   - Open the signed delivery link and confirm the downloaded archive matches its receipt SHA-256.
   - Issue a full refund inside the merchant dashboard.
   - Confirm the refund webhook arrives and the delivery link immediately returns `410`.
   - Confirm monthly reconciliation nets to zero (`gross - refund = 0`).
4. Promote the exact verified commit to production and verify `HTTP 200` on `/`, `/products`, `/proof`, and `/kit`.

**Day 7 exit evidence:** merchant receipt, opened delivery proof, refund confirmation, and net-zero reconciliation log tied to one exact Git commit.

---

## Stop rule

If checkout, webhook signature checks, signed delivery, refund revocation, or buyer support breaks at any point after opening checkout, set `COMMERCE_MODE=off` immediately to fail closed (`503 available_soon`) and resolve the broken link before accepting another order.
