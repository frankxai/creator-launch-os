# Creator Launch OS — Commercial Kit

The free core gives you a storefront that deploys with zero environment variables. This kit is the operating layer around it: the seven-day launch playbook, canonical manifests, merchant integration runbook, Notion-importable desk, and telemetry schema.

## Start here (under 60 minutes)

1. Read `01-launch-playbook.pdf` (typeset from `01-launch-playbook.md`).
2. Copy `02-manifest-pack/offer.facts.template.json` to your repository root as `offer.facts.json` and fill in your SKU.
3. Run `pnpm check:offer` and `node scripts/launch-agent.mjs verify-offer offer.facts.json`.
4. Run the test-mode HMAC rehearsal from `03-merchant-integration-guide.md`.

Your first win: a printed `TEST_REHEARSAL_PASSED_NOT_A_SALE` receipt proving `order.paid → entitlement → SHA-256 ZIP download → refund → revoked` for your own SKU, with zero money moved.

## Contents

| File | Use it to |
| --- | --- |
| `01-launch-playbook.md` & `01-launch-playbook.pdf` | Move from fresh clone to first verified paid order across seven days |
| `02-manifest-pack/` | Keep one set of facts across your storefront, manifests, and listings |
| `03-merchant-integration-guide.md` | Wire one merchant webhook adapter with signature verification |
| `04-fulfillment-runbook.md` | Operate orders, delivery links, refunds, and monthly reconciliation |
| `05-policy-templates/` | Publish aligned refund and support policies |
| `06-funnel-telemetry.schema.json` | Validate funnel events without mixing test and live totals |
| `07-notion-import-desk/` | Import a launch checklist page and two SKU/reconciliation databases into Notion (`Import → Markdown & CSV`) |

## License and GSAP boundary

- Commercial terms draft: see `LICENSE-DRAFT.md` until owner-ratified terms ship with live checkout.
- GSAP stays strictly in the free MIT repository core (`components/home-motion.tsx` and `components/template-preview.tsx`). No GSAP file or license dependency ships inside `commercial/kit/`.
