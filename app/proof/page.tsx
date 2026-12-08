import type { Metadata } from "next"
import { ArrowRight, Download, FileCode2, ShieldCheck, Terminal } from "lucide-react"
import Link from "next/link"

import { formatBytes, getFreeProofArtifacts } from "@/lib/kit-catalog"

export const metadata: Metadata = {
  title: "Proof & Comparison",
  description:
    "Verify Creator Launch OS locally in under 10 minutes, inspect the 60-minute rehearsal loop, and compare evidence against ShipFast and Next.js SaaS Starter.",
}

const sampleRehearsalReceipt = `{
  "state": "TEST_REHEARSAL_PASSED_NOT_A_SALE",
  "base": "http://127.0.0.1:3000",
  "steps": [
    ["order.paid", 200, "granted"],
    ["replay ignored", 200, "duplicate"],
    ["delivery opened", 200, "entitlement_metadata"],
    ["verified kit download", 200, 31482, "sha256_matches_receipt"],
    ["order.refunded", 200, "revoked"],
    ["delivery after refund", 410, "E_REVOKED"],
    ["kit download after refund", 410],
    ["forged webhook", 401, "rejected"]
  ]
}`

const comparisonRows = [
  {
    dimension: "Core price & license",
    ours: "Free core: $0 (MIT). Commercial Kit: price undecided (decision_required).",
    shipfast: "$199 Starter / $249 All-in / $299 bundle; proprietary private repo license.",
    saasStarter: "$0 (MIT license).",
    evidence: "Repo LICENSE · shipfa.st HTML fetched 2026-12-08 · nextjs/saas-starter GitHub",
  },
  {
    dimension: "Steps to green zero-env verify",
    ours: "3 commands (clone, pnpm install [25.5s], pnpm verify [1m23s-2m47s]); 0 env vars needed.",
    shipfast: "Purchase + GitHub invite + DB/Email/Stripe env vars before testing flows (build speed unverifiable externally).",
    saasStarter: "Requires Postgres + db:setup/migrate/seed + Stripe CLI login before running.",
    evidence: "Measured locally 2026-12-08 · shipfa.st FAQ · saas-starter README",
  },
  {
    dimension: "Digital product delivery & refund revocation",
    ours: "HMAC webhook -> signed TTL delivery link -> SHA-256 ZIP -> automatic 410 revocation on refund.",
    shipfast: "Stripe / Lemon Squeezy SaaS checkout & webhooks; signed ZIP delivery & revocation test loop not advertised.",
    saasStarter: "Subscription & Stripe Customer Portal for multi-user SaaS; no signed file delivery loop.",
    evidence: "tests/commerce-loop.test.mjs & rehearsal · shipfa.st · saas-starter README",
  },
  {
    dimension: "Refund policy",
    ours: "Draft 14-day window (or pending owner 30-day decision) with automatic entitlement revocation.",
    shipfast: "No refunds once repository access is granted.",
    saasStarter: "N/A (free MIT repository).",
    evidence: "commercial/policies/REFUND-POLICY.md · shipfa.st FAQ 2026-12-08",
  },
  {
    dimension: "Agent-readable contracts",
    ours: "offer.facts.json, /agent-manifest.json, 06-funnel-telemetry.schema.json, launch-agent.mjs presets, verification-skill.zip.",
    shipfast: "Markets codebase structure for Cursor / Copilot; no offer manifest or telemetry schema advertised.",
    saasStarter: "None included.",
    evidence: "Verified in-repo files · shipfa.st FAQ 2026-12-08",
  },
  {
    dimension: "Auth, email & live DB included today",
    ours: "Intentionally omitted in core (waitlist adapter fails closed until KV/Supabase configured; no OAuth or Mailgun).",
    shipfast: "Google OAuth + Magic Links, MongoDB/Supabase, Mailgun/Resend, Discord community.",
    saasStarter: "Drizzle Postgres, JWT auth, team RBAC, Stripe Customer Portal.",
    evidence: "docs/PRODUCT-CONTRACT.md · shipfa.st · saas-starter package.json",
  },
] as const

export default function ProofPage() {
  const proofArtifacts = getFreeProofArtifacts()

  return (
    <main id="main-content">
      <section className="drafting-field border-b border-line bg-paper py-14 sm:py-20">
        <div className="shell max-w-4xl">
          <p className="eyebrow inline-flex items-center gap-2 text-signal-ink">
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
            Free verification &amp; first-win desk
          </p>
          <h1 className="mt-5 font-serif text-5xl font-normal leading-[0.98] tracking-[-0.02em] text-ink sm:text-6xl">
            Verify the whole stack before deciding anything.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-ink/80 sm:text-lg sm:leading-8">
            Run the MIT core with zero environment variables in under 10 minutes, inspect the downloadable proof artifacts, or rehearse your own SKU through HMAC delivery and refund revocation in under 60 minutes.
          </p>
        </div>
      </section>

      <section className="border-b border-line bg-paper-bright py-14 sm:py-20">
        <div className="shell grid gap-10 lg:grid-cols-2">
          <div className="min-w-0 border border-ink/20 bg-paper p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-muted">
              <Terminal className="size-4 text-ink" aria-hidden="true" />
              <span className="font-mono text-xs">Step 1 · Under 10 minutes · 0 env vars</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl text-ink">Run the free MIT proof locally</h2>
            <p className="mt-3 text-sm leading-6 text-ink/80">
              Type-check, ESLint, 100+ unit and contract tests, and a full production Next.js 16 build run without accounts, API keys, or databases.
            </p>
            <pre
              tabIndex={0}
              aria-label="Step 1 clone and verify commands"
              className="mt-5 overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] border border-line bg-ink p-4 font-mono text-xs leading-6 text-paper"
            >
{`git clone https://github.com/frankxai/creator-launch-os
cd creator-launch-os
pnpm install --frozen-lockfile
pnpm verify`}
            </pre>
            <p className="mt-4 font-mono text-xs text-muted">
              Baseline measured 2026-12-08: pnpm install 25.5s · pnpm verify (116 tests + build).
            </p>
          </div>

          <div className="min-w-0 border border-ink/20 bg-paper p-6 sm:p-8">
            <div className="flex items-center gap-2.5 text-muted">
              <ShieldCheck className="size-4 text-signal" aria-hidden="true" />
              <span className="font-mono text-xs">Step 2 · Target &lt; 60 minutes · Your SKU</span>
            </div>
            <h2 className="mt-3 font-serif text-3xl text-ink">Get your first-win rehearsal receipt</h2>
            <p className="mt-3 text-sm leading-6 text-ink/80">
              Drop your product SKU into <code className="font-mono text-xs">offer.facts.json</code>, package the kit ZIP, start loopback test mode, and verify ZIP download plus refund revocation.
            </p>
            <pre
              tabIndex={0}
              aria-label="Step 2 commerce rehearsal commands"
              className="mt-5 overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] border border-line bg-ink p-4 font-mono text-xs leading-6 text-paper"
            >
{`node scripts/launch-agent.mjs \\
  verify-offer offer.facts.json
pnpm package:kit
COMMERCE_MODE=test COMMERCE_MERCHANT=fixture \\
COMMERCE_WEBHOOK_SECRET=<32+ chars> \\
COMMERCE_DELIVERY_SECRET=<32+ chars> \\
COMMERCE_TEST_KIT_REVISION=<40-hex> \\
COMMERCE_TEST_KIT_SHA256=<64-hex> pnpm start
COMMERCE_WEBHOOK_SECRET=<same> \\
COMMERCE_TEST_KIT_SHA256=<same> \\
pnpm commerce:rehearse http://127.0.0.1:3000`}
            </pre>
          </div>
        </div>

        <div className="shell mt-10 border border-ink/20 bg-paper">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 className="font-serif text-2xl text-ink">Downloadable proof tools &amp; Figma exports</h2>
              <p className="mt-1 text-sm text-muted">Real files served directly from this deployment.</p>
            </div>
            <Link
              href="/kit"
              className="press-action inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-sm font-medium text-paper hover:bg-ink-soft"
            >
              Join Commercial Kit waitlist
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-line">
            {proofArtifacts.map((item) => (
              <li key={item.path} className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="mt-1 text-sm text-muted">{item.purpose}</p>
                  <p className="mt-1 font-mono text-xs text-ink/70">
                    {item.path} · {item.format} · {formatBytes(item.bytes)}
                  </p>
                </div>
                <a
                  href={item.href}
                  className="press-action inline-flex min-h-11 shrink-0 items-center gap-2 border border-ink px-4 text-sm font-medium text-ink hover:bg-ink hover:text-paper"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Open / download
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-b border-line bg-paper py-14 sm:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-muted">
              <FileCode2 className="size-4 text-ink" aria-hidden="true" />
              <span className="font-mono text-xs">Execution intelligence contract</span>
            </div>
            <h2 className="mt-3 font-serif text-4xl font-normal text-ink">
              Run presets directly from any coding agent
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/80">
              No proprietary dashboard required. Point Claude Code, Codex, Cursor, or Antigravity at <code className="bg-paper-laid px-1.5 py-0.5 font-mono text-xs">/agent-manifest.json</code> and run file-level presets against your own manifests, telemetry logs, or delivery ZIPs.
            </p>
            <div className="mt-6 divide-y divide-line border-y border-line">
              <div className="min-w-0 py-3.5">
                <p className="[overflow-wrap:anywhere] font-mono text-xs font-semibold text-ink">node scripts/launch-agent.mjs verify-offer offer.facts.json</p>
                <p className="mt-1 text-sm text-muted">Checks SKU pattern, undecided-price guard, refund window, and manifest parity.</p>
              </div>
              <div className="min-w-0 py-3.5">
                <p className="[overflow-wrap:anywhere] font-mono text-xs font-semibold text-ink">node scripts/launch-agent.mjs verify-telemetry &lt;events.jsonl&gt;</p>
                <p className="mt-1 text-sm text-muted">Validates events against 06-funnel-telemetry.schema.json and isolates test vs live counts.</p>
              </div>
              <div className="min-w-0 py-3.5">
                <p className="[overflow-wrap:anywhere] font-mono text-xs font-semibold text-ink">node scripts/launch-agent.mjs verify-delivery &lt;receipt.json&gt; &lt;file&gt;</p>
                <p className="mt-1 text-sm text-muted">Matches delivered archive or member SHA-256 bytes against the packager receipt.</p>
              </div>
            </div>
          </div>

          <div className="min-w-0 border border-ink bg-ink p-6 text-paper">
            <p className="font-mono text-xs text-paper/75">Sample output · scripts/commerce-rehearsal.mjs</p>
            <pre
              tabIndex={0}
              aria-label="Sample rehearsal receipt JSON"
              className="mt-4 overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-xs leading-6 text-paper/95"
            >
              {sampleRehearsalReceipt}
            </pre>
          </div>
        </div>
      </section>

      <section id="compare" className="bg-paper-bright py-14 sm:py-20">
        <div className="shell">
          <p className="eyebrow text-muted">Same-task benchmark · 2026-12-08</p>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl font-normal tracking-[-0.015em] text-ink sm:text-5xl">
            Side-by-side vs ShipFast and Next.js SaaS Starter
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-ink/80">
            Evaluated on one concrete task: set up a self-hosted Next.js storefront selling one digital product with webhook-verified delivery and refund revocation. Private ShipFast repository internals were not accessed and are marked honestly.
          </p>

          <p className="mt-4 font-mono text-xs text-muted md:hidden">
            Scroll comparison table sideways to inspect all columns →
          </p>
          <div
            tabIndex={0}
            aria-label="Side-by-side comparison table vs ShipFast and Next.js SaaS Starter"
            className="mt-4 overflow-x-auto border border-ink/20 bg-paper md:mt-8"
          >
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-ink bg-paper-laid">
                  <th className="p-4 font-semibold text-ink">Dimension</th>
                  <th className="p-4 font-semibold text-ink">Creator Launch OS</th>
                  <th className="p-4 font-semibold text-ink">ShipFast (shipfa.st)</th>
                  <th className="p-4 font-semibold text-ink">Next.js SaaS Starter</th>
                  <th className="p-4 font-semibold text-ink">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {comparisonRows.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <th className="p-4 font-medium text-ink">{row.dimension}</th>
                    <td className="p-4 text-ink/90">{row.ours}</td>
                    <td className="p-4 text-muted">{row.shipfast}</td>
                    <td className="p-4 text-muted">{row.saasStarter}</td>
                    <td className="p-4 font-mono text-xs text-muted">{row.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  )
}
