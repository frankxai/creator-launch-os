# Notion Import Desk (Markdown + CSV)

This package gives you a real, offline-owned Notion launch tracker without needing a custom SaaS dashboard or a third-party duplicate link.

## Files included

| File | Notion import target | Purpose |
| --- | --- | --- |
| `01-Launch-Checklist.md` | Notion Page | Seven-day launch checklist with native Markdown checkboxes (`- [ ]`) |
| `02-SKU-Release-Ledger.csv` | Notion Database | Track each SKU, license, refund window, price state, and owner gate |
| `03-Order-Reconciliation-Log.csv` | Notion Database | Monthly reconciliation log aligned with `06-funnel-telemetry.schema.json` |

## How to import into Notion (3 steps)

1. Open any Notion workspace page, click **`...`** (or **Settings & Members** in the sidebar) → **Import**.
2. Choose **Text & Markdown** to import `01-Launch-Checklist.md` as a structured page.
3. Choose **CSV** to import `02-SKU-Release-Ledger.csv` and `03-Order-Reconciliation-Log.csv` as typed Notion databases.

No external Notion template URL is assumed or required; you own every row as plain text in your repository.
