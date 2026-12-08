# Creator Launch OS

[![Template CI](https://github.com/frankxai/creator-launch-os/actions/workflows/ci.yml/badge.svg)](https://github.com/frankxai/creator-launch-os/actions/workflows/ci.yml)

A self-hosted Next.js 16 storefront and launch kit for independent technical creators and AI builders who want tested checkout-to-delivery-to-refund plumbing without wasting a weekend on payment glue. Built with Next.js 16, TypeScript, Tailwind CSS 4, GenCreator Territory B typography (`#fbf9f5`, `#221f1b`, `#c8322a`), and GSAP isolated inside the MIT core.

## End-to-end customer path

`Discover (/) → Free proof < 10 min (/proof) → 4-field priceBand waitlist (/kit) → HMAC delivery rehearsal < 60 min → First win`

## Verify free in under 10 minutes (zero secrets)

```bash
git clone https://github.com/frankxai/creator-launch-os
cd creator-launch-os
pnpm install --frozen-lockfile
pnpm verify
```

No environment variables are required. Without checkout or waitlist storage credentials, `/kit` renders `"Available soon"`, `/api/commerce/*` returns `503 available_soon`, and `/api/waitlist` fails closed with `503 storage_unconfigured`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | GenCreator Territory B storefront discovery and real kit specimen overview |
| `/proof` | 10-minute free proof, 60-minute rehearsal walkthrough, agent presets, and ShipFast comparison |
| `/kit` | Free MIT core vs Commercial Kit, full disk inventory, and 4-field `priceBand` waitlist |
| `/products` | Searchable sample release catalog |
| `/products/[slug]` | Product decision page |
| `/checkout/[slug]` | Safe no-payment fallback when checkout is not configured |
| `/studio` | Clearly labeled sample operating view (`/studio/templates` interactive atelier) |
| `/delivery-proof/index.html` | Offline browser SHA-256 comparison workbench + `delivery-proof.pdf` + `verification-skill.zip` |
| `/api/waitlist` | Fail-closed 4-field demand capture (`email`, `priceBand`, `role`, `reason`) supporting Upstash KV or Supabase |
| `/api/commerce/webhook`, `/api/commerce/delivery` | HMAC webhook and signed delivery endpoints; refuse all requests while `COMMERCE_MODE` is off |
| `/api/health` | Deployment health endpoint |

## Execution intelligence & agent presets

Point any local or cloud coding agent at [`public/agent-manifest.json`](public/agent-manifest.json), [`offer.facts.json`](offer.facts.json), and [`docs/AGENT-EXECUTION-CONTRACT.md`](docs/AGENT-EXECUTION-CONTRACT.md).

```bash
node scripts/launch-agent.mjs preset-manifest
node scripts/launch-agent.mjs verify-offer offer.facts.json
node scripts/launch-agent.mjs verify-telemetry <events.jsonl>
node scripts/launch-agent.mjs verify-delivery <receipt.json> <artifact> [--member <path>]
```

## Commercial Kit & rehearsal (< 60 min)

```bash
pnpm package:kit
pnpm build
COMMERCE_MODE=test COMMERCE_MERCHANT=fixture COMMERCE_WEBHOOK_SECRET=<32+ chars> COMMERCE_DELIVERY_SECRET=<32+ chars> COMMERCE_TEST_KIT_REVISION=<40-hex> COMMERCE_TEST_KIT_SHA256=<64-hex> pnpm start
COMMERCE_WEBHOOK_SECRET=<same> COMMERCE_TEST_KIT_SHA256=<same> pnpm commerce:rehearse http://127.0.0.1:3000
```

## Exports & design handoff

- **7-Day Launch Playbook PDF**: rebuild via `pnpm pdf:playbook` (`commercial/kit/01-launch-playbook.pdf`)
- **Notion-importable launch desk**: `commercial/kit/07-notion-import-desk/` (`Import → Markdown & CSV`)
- **Figma-ready SVGs**: `public/exports/figma/creator-launch-os-kit-cover.svg` and `creator-launch-os-architecture-sheet.svg`
- **v0 landing prompt**: [`prompts/v0-territory-b-landing.md`](prompts/v0-territory-b-landing.md) and [`docs/V0-BUILD-BRIEF.md`](docs/V0-BUILD-BRIEF.md)
- **Competitor evidence**: [`docs/SHIPFAST-COMPARISON.md`](docs/SHIPFAST-COMPARISON.md)

## License

The repository outside `commercial/` is **MIT**. GSAP stays strictly in the free MIT core (`components/home-motion.tsx` and `components/template-preview.tsx`) and never enters `commercial/kit/`. `commercial/` holds the draft Commercial Kit and its pending terms (`commercial/LICENSE-DRAFT.md`).
