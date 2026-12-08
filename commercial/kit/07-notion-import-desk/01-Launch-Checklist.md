# Creator Launch OS — 7-Day Launch Checklist

> Import into Notion via **Import → Text & Markdown**.

## Day 1 — Free MIT core
- [ ] Clone `frankxai/creator-launch-os`
- [ ] Run `pnpm install --frozen-lockfile`
- [ ] Run `pnpm verify` with zero environment variables
- [ ] Confirm `/kit` displays `"Available soon"` and `/api/commerce/*` returns `503`

## Day 2 — Single set of facts
- [ ] Copy `02-manifest-pack/offer.facts.template.json` to `offer.facts.json`
- [ ] Keep `price.state` as `decision_required` and `price.amount` as `null`
- [ ] Run `pnpm check:offer` with zero drift
- [ ] Run `node scripts/launch-agent.mjs verify-offer offer.facts.json`

## Day 3 — Own catalog and editorial review
- [ ] Replace sample products in `lib/products.ts`
- [ ] Update site identity and canonical URL in `lib/site.ts`
- [ ] Audit public copy: sentence case, concrete proof, zero hype adjectives
- [ ] Re-run `pnpm verify`

## Day 4 — Price-band demand and owner decisions
- [ ] Provision durable waitlist storage (Upstash/Vercel KV REST or Supabase)
- [ ] Collect four-field `priceBand` waitlist responses on `/kit`
- [ ] Lock `price.amount` and `price.currency` in `offer.facts.json`
- [ ] Choose one merchant adapter and private file storage
- [ ] Approve one consistent refund window (`14` or `30` days) and support inbox

## Day 5 — Local HMAC commerce rehearsal
- [ ] Run `pnpm package:kit` on a clean commit
- [ ] Boot `pnpm start` with `COMMERCE_MODE=test` and `COMMERCE_MERCHANT=fixture`
- [ ] Run `pnpm commerce:rehearse http://127.0.0.1:3000`
- [ ] Archive `TEST_REHEARSAL_PASSED_NOT_A_SALE` receipt and ZIP SHA-256 match

## Day 6 — Telemetry and delivery proof
- [ ] Validate telemetry JSONL against `06-funnel-telemetry.schema.json`
- [ ] Verify downloaded kit bytes with `verification-skill.zip` (`verify.py`)
- [ ] Import `02-SKU-Release-Ledger.csv` and `03-Order-Reconciliation-Log.csv`

## Day 7 — Real-card check and go-live
- [ ] Wire reviewed live merchant adapter + durable `CommerceStore`
- [ ] Run one real purchase → download → refund → revocation check on preview
- [ ] Confirm net reconciliation equals zero
- [ ] Promote verified commit to production and verify `HTTP 200`
