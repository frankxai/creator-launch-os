# Agent execution contract — Creator Launch OS

Any local or cloud coding agent (Claude Code, Codex, Cursor, Windsurf, OpenCode, Antigravity) can inspect, validate, and rehearse a release without clicking through a custom dashboard.

## 1. Point an agent at this repository

Give the agent two pointers:

1. Read `public/agent-manifest.json` (served live at `/agent-manifest.json` and `/.well-known/creator-launch-os.json`) and `offer.facts.json`.
2. Optional offline skill install: unzip `public/delivery-proof/verification-skill.zip` into `.agents/skills/verify-creator-delivery/` or `.claude/skills/verify-creator-delivery/`.

## 2. File-level "run this preset on this file" contract

| Preset | Run command | Target file | What it verifies |
| --- | --- | --- | --- |
| `verify-offer` | `node scripts/launch-agent.mjs verify-offer offer.facts.json` | `offer.facts.json` | Valid SKU/price/refund rules and zero drift with `product.manifest.yaml`, `marketplace.listing.yaml`, `template.manifest.json`, and `package.json` |
| `verify-telemetry` | `node scripts/launch-agent.mjs verify-telemetry <events.jsonl>` | `*.jsonl` | Validates each JSONL row against `commercial/kit/06-funnel-telemetry.schema.json` and summarizes live vs test events separately |
| `verify-delivery` | `node scripts/launch-agent.mjs verify-delivery <receipt.json> <artifact> [--member <path>]` | `receipt.json` + `.zip` or file | Checks SHA-256 and byte length against an immutable `package-release` or `package-kit` receipt |
| `preset-manifest` | `node scripts/launch-agent.mjs preset-manifest` | stdout JSON | Prints machine-readable preset discovery JSON |

## 3. First-win flow for a buyer (< 60 minutes)

1. Replace the SKU fields in `offer.facts.json` (`sku_id`, `title`, `promise`, keeping `price.state: "decision_required"` until ready).
2. Run `node scripts/launch-agent.mjs verify-offer offer.facts.json`.
3. Commit cleanly, run `pnpm package:kit`, start test mode on loopback (`COMMERCE_MODE=test COMMERCE_MERCHANT=fixture ... pnpm start`), and run `pnpm commerce:rehearse http://127.0.0.1:3000`.
4. Verify the downloaded kit bytes with `node scripts/launch-agent.mjs verify-delivery dist/kit/<stem>/receipt.json dist/kit/<stem>/<archive>.zip`.
