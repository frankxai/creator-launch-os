import { ArrowRight, Check, FileCheck2, ShieldCheck, Terminal } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { HomeMotion } from "@/components/home-motion"
import { LaunchConsole } from "@/components/launch-console"
import { ProductExplorer } from "@/components/product-explorer"
import { formatBytes, getKitSpecimens } from "@/lib/kit-catalog"
import { products } from "@/lib/products"
import offer from "@/offer.facts.json"

const launchPathSteps = [
  {
    number: "01",
    title: "Prove the core free in under 10 minutes",
    detail:
      "Clone the MIT repository, run pnpm install and pnpm verify with zero environment variables, then test SHA-256 verification using delivery-proof.pdf and verification-skill.zip.",
    signal: "Free proof (< 10 min)",
    value: "Zero secrets · 100+ automated checks",
    proof: ["pnpm verify passes locally", "delivery-proof.pdf (A5 field guide)", "verification-skill.zip offline checker"],
  },
  {
    number: "02",
    title: "Capture price-band demand before opening checkout",
    detail:
      "The Commercial Kit price stays undecided until buyer responses and owner approval complete. The four-field waitlist fails closed unless Upstash KV or Supabase is provisioned.",
    signal: "Honest waitlist gate",
    value: "email · priceBand · role · reason",
    proof: ["503 fail-closed when storage unset", "No raw emails in logs or GET responses", "Single pending refund window"],
  },
  {
    number: "03",
    title: "Win your first rehearsal in under 60 minutes",
    detail:
      "Replace SKU facts in offer.facts.json, validate with launch-agent.mjs verify-offer, package the kit ZIP, and run pnpm commerce:rehearse for a signed TEST_REHEARSAL_PASSED_NOT_A_SALE receipt.",
    signal: "First win (< 60 min)",
    value: "HMAC order -> ZIP -> 410 on refund",
    proof: ["Verified HMAC webhook signature", "SHA-256 kit archive download", "Immediate 410 revocation on refund"],
  },
] as const

const freeCoreGuarantees = [
  "Deploys with zero required environment variables or accounts",
  "HMAC webhook to signed ZIP delivery to 410 refund revocation",
  "Agent-readable offer.facts.json, telemetry schema, and CLI presets",
  "GSAP motion kept strictly inside the MIT core boundary",
] as const

export default function HomePage() {
  const specimens = getKitSpecimens()

  return (
    <HomeMotion>
      <main id="main-content">
        <section className="drafting-field paper-grain border-b border-line bg-paper">
          <div className="shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:py-16">
            <div className="min-w-0">
              <p data-hero-follow className="eyebrow inline-flex items-center gap-2 text-ink/85">
                <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
                MIT free core · Commercial Kit · v{offer.version}
              </p>

              <h1 className="mt-5 max-w-3xl font-serif text-5xl font-normal leading-[0.95] tracking-[-0.02em] text-ink sm:text-6xl lg:text-[4.5rem]">
                <span data-hero-line className="block">Sell one digital</span>
                <span data-hero-line className="block">product with proof,</span>
                <span data-hero-line className="block">not a weekend of glue.</span>
              </h1>

              <p data-hero-follow className="mt-5 max-w-xl text-base leading-7 text-ink/80 sm:text-lg sm:leading-8">
                A self-hosted Next.js 16 storefront for indie builders and technical creators who already made a skill pack, prompt pack, template, or PDF—with tested HMAC delivery, refund revocation, and agent-readable manifests.
              </p>

              <div data-hero-follow className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/proof"
                  className="press-action inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-soft"
                >
                  Verify free in 10 min
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/kit"
                  className="press-action inline-flex min-h-12 items-center gap-2 border border-ink/35 bg-paper-bright px-5 text-sm font-medium text-ink hover:border-ink"
                >
                  Inspect Commercial Kit &amp; waitlist
                </Link>
              </div>

              <div data-hero-follow className="mt-7 min-w-0 border border-line bg-paper-bright p-4">
                <p className="font-mono text-xs text-muted">Zero-env local proof (clone, install, verify)</p>
                <code tabIndex={0} aria-label="Zero-env clone and verify commands" className="mt-2 block overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] font-mono text-xs leading-6 text-ink">
                  git clone https://github.com/frankxai/creator-launch-os &amp;&amp; cd creator-launch-os &amp;&amp; pnpm install &amp;&amp; pnpm verify
                </code>
              </div>
            </div>

            <div data-hero-stage className="min-w-0 space-y-4">
              <div className="border border-line bg-paper-bright p-2.5">
                <Image
                  src="/images/launch-desk-still-life.webp"
                  alt="Editorial studio desk with charcoal linen workbook, folded archival cream sheets, brass pen, and crimson edition tab on warm uncoated paper"
                  width={1376}
                  height={768}
                  priority
                  loading="eager"
                  className="h-auto max-h-[230px] w-full object-cover"
                />
              </div>

              <div data-depth="6">
                <LaunchConsole />
              </div>

              <div className="grid grid-cols-1 border border-line bg-paper-bright font-mono text-xs sm:grid-cols-3">
                <div className="min-w-0 border-b border-line p-3 sm:border-b-0 sm:border-r">
                  <span className="block text-muted">Free core</span>
                  <span className="mt-1 block font-medium text-ink">MIT · 0 secrets</span>
                </div>
                <div className="min-w-0 border-b border-line p-3 sm:border-b-0 sm:border-r">
                  <span className="block text-muted">Rehearsal</span>
                  <span className="mt-1 block font-medium text-ink">&lt; 60 sec loop</span>
                </div>
                <div className="min-w-0 p-3">
                  <span className="block text-muted">Kit files</span>
                  <span className="mt-1 block font-medium text-ink">{specimens.length} inspectable</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section data-release-story className="border-b border-line bg-paper-bright">
          <div className="shell grid gap-14 py-16 sm:py-24 lg:grid-cols-[0.86fr_1.14fr] lg:gap-20 lg:py-0">
            <div className="min-w-0 lg:py-24">
              <p className="eyebrow text-muted">One end-to-end path</p>
              <h2 className="text-balance mt-4 font-serif text-4xl font-normal tracking-[-0.015em] text-ink sm:text-5xl">
                From clone to first verified delivery receipt.
              </h2>
              <div className="mt-10 border-t border-ink">
                {launchPathSteps.map((layer) => (
                  <article key={layer.number} data-story-step className="story-step grid gap-3 border-b border-line py-8 lg:content-center lg:py-12">
                    <span className="font-mono text-xs text-muted">{layer.number}</span>
                    <h3 className="font-serif text-3xl font-normal text-ink">{layer.title}</h3>
                    <p className="max-w-xl text-[15px] leading-7 text-ink/80">{layer.detail}</p>
                    <p className="font-mono text-xs text-muted">{layer.value}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="sticky top-20 flex min-h-[calc(100vh-5rem)] items-center py-12">
                <div className="story-stage relative w-full overflow-hidden border border-ink bg-paper-laid p-8 text-ink">
                  <div className="absolute bottom-8 left-8 top-8 w-px bg-line" aria-hidden="true">
                    <div data-story-progress className="h-full w-px bg-signal" />
                  </div>
                  <div className="relative min-h-[420px] pl-10" aria-hidden="true">
                    {launchPathSteps.map((layer, index) => (
                      <div key={layer.number} data-story-panel className={`story-panel ${index === 0 ? "is-first" : ""}`}>
                        <div className="flex items-start justify-between gap-5">
                          <div>
                            <p className="font-mono text-xs text-signal-ink">Stage {layer.number}</p>
                            <p className="mt-3 font-serif text-4xl leading-tight text-ink">{layer.signal}</p>
                          </div>
                          <span className="border border-ink/25 bg-paper px-3 py-1 font-mono text-xs text-ink">
                            Inspectable step
                          </span>
                        </div>
                        <div className="mt-10 border-y border-ink/20 bg-paper px-5">
                          {layer.proof.map((item, proofIndex) => (
                            <div key={item} className="grid grid-cols-[36px_1fr_auto] items-center gap-4 border-b border-line py-4 last:border-b-0">
                              <span className="font-mono text-xs text-muted">0{proofIndex + 1}</span>
                              <span className="text-sm font-medium text-ink">{item}</span>
                              <Check className="size-4 text-ink" aria-hidden="true" />
                            </div>
                          ))}
                        </div>
                        <p className="mt-7 max-w-md text-sm leading-7 text-ink/80">{layer.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-paper py-16 sm:py-24">
          <div className="shell">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
              <div className="min-w-0">
                <p className="eyebrow text-muted">Actual kit inventory</p>
                <h2 className="text-balance mt-4 font-serif text-4xl font-normal tracking-[-0.015em] text-ink sm:text-5xl">
                  Every playbook, schema, and Notion template on disk.
                </h2>
                <p className="mt-4 max-w-lg text-base leading-7 text-ink/80">
                  Every item inside <code className="bg-paper-laid px-1.5 py-0.5 font-mono text-xs">commercial/kit/</code> is manifest-tracked and checksummed by <code className="bg-paper-laid px-1.5 py-0.5 font-mono text-xs">pnpm package:kit</code>—including the 7-Day Launch Playbook PDF and Notion-importable Markdown/CSV desk.
                </p>

                <div className="mt-7 border border-line bg-paper-bright p-3">
                  <Image
                    src="/images/creator-launch-kit-cover.webp"
                    alt="Creator Launch OS archival linen slipcase, specimen sheets, crimson ribbon tab, and brushed steel ruler"
                    width={1200}
                    height={896}
                    loading="eager"
                    className="h-auto w-full object-cover"
                  />
                </div>

                <div className="mt-6 flex flex-wrap gap-4">
                  <Link
                    href="/kit"
                    className="press-action inline-flex min-h-11 items-center gap-2 bg-ink px-5 text-sm font-medium text-paper hover:bg-ink-soft"
                  >
                    Open Commercial Kit &amp; waitlist
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <a
                    href="/delivery-proof/delivery-proof.pdf"
                    download
                    className="press-action inline-flex min-h-11 items-center gap-2 border border-ink/30 bg-paper-bright px-5 text-sm font-medium text-ink hover:border-ink"
                  >
                    Download free delivery-proof.pdf
                  </a>
                </div>
              </div>

              <div className="min-w-0 border border-ink/20 bg-paper-bright">
                <div className="flex items-center justify-between gap-2 border-b border-ink px-5 py-3.5">
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere] font-mono text-xs text-ink">commercial/kit/kit.manifest.json</span>
                  <span className="shrink-0 font-mono text-xs text-muted">{specimens.length} files</span>
                </div>
                <ul className="divide-y divide-line">
                  {specimens.slice(0, 10).map((item) => (
                    <li key={item.path} className="grid min-w-0 gap-1 px-5 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-4">
                      <div className="min-w-0">
                        <p className="[overflow-wrap:anywhere] font-mono text-xs font-medium text-ink">{item.path}</p>
                        <p className="mt-1 text-sm text-muted">{item.purpose}</p>
                      </div>
                      <span className="font-mono text-xs text-ink/75 sm:whitespace-nowrap">
                        {item.format} · {formatBytes(item.bytes)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-line bg-paper-laid px-5 py-3.5 text-sm">
                  <Link href="/kit#inventory" className="font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
                    Inspect all {specimens.length} packaged files and schemas →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="releases" className="border-b border-line bg-paper-bright py-16 sm:py-24">
          <div className="shell">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow text-muted">Sample catalog</p>
                <h2 className="mt-3 font-serif text-4xl font-normal tracking-[-0.015em] text-ink sm:text-5xl">
                  Three sample shapes of digital work.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-muted">
                Specific sample copy in <code className="bg-paper-laid px-1 py-0.5 font-mono text-xs">lib/products.ts</code> so you can judge spacing and density before swapping in your own SKUs.
              </p>
            </div>
            <div className="mt-10">
              <ProductExplorer products={products} />
            </div>
          </div>
        </section>

        <section className="border-b border-line bg-ink py-16 text-paper sm:py-24">
          <div className="shell grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            <div className="min-w-0">
              <p className="eyebrow inline-flex items-center gap-2 text-paper/80">
                <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
                Free MIT core + agent contract
              </p>
              <h2 className="text-balance mt-4 font-serif text-4xl font-normal leading-[1.04] text-paper sm:text-5xl">
                Built so builders and coding agents verify before buying.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-7 text-paper/80">
                Inspect every route, test the HMAC fulfillment loop locally, compare honestly against ShipFast and Next.js SaaS Starter, or point an agent directly at <code className="bg-paper/10 px-1.5 py-0.5 font-mono text-xs text-paper">/agent-manifest.json</code>.
              </p>
              <div className="mt-7 flex flex-wrap gap-4">
                <Link
                  href="/proof#compare"
                  className="press-action inline-flex min-h-12 items-center gap-2 bg-paper px-6 text-sm font-medium text-ink hover:bg-paper-laid"
                >
                  Compare vs ShipFast
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <a
                  href="/delivery-proof/verification-skill.zip"
                  download
                  className="press-action inline-flex min-h-12 items-center gap-2 border border-paper/35 px-5 text-sm font-medium text-paper hover:border-paper"
                >
                  Download verification-skill.zip
                </a>
              </div>
            </div>

            <div className="min-w-0 divide-y divide-paper/15 border-y border-paper/15">
              {freeCoreGuarantees.map((item) => (
                <div key={item} className="flex items-center gap-4 py-4">
                  <ShieldCheck className="size-5 shrink-0 text-paper/85" aria-hidden="true" />
                  <span className="text-base text-paper/90">{item}</span>
                </div>
              ))}
              <div className="flex min-w-0 items-center gap-4 py-4">
                <Terminal className="size-5 shrink-0 text-paper/80" aria-hidden="true" />
                <code className="min-w-0 flex-1 [overflow-wrap:anywhere] font-mono text-xs text-paper/85">
                  node scripts/launch-agent.mjs verify-offer offer.facts.json
                </code>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-paper-laid py-16 sm:py-20">
          <div className="shell flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow inline-flex items-center gap-2 text-muted">
                <FileCheck2 className="size-4 text-ink" aria-hidden="true" />
                First win target · under 60 minutes
              </p>
              <h2 className="text-balance mt-3 max-w-3xl font-serif text-4xl font-normal tracking-[-0.015em] text-ink sm:text-5xl">
                Drop your SKU into offer.facts.json and run the full rehearsal.
              </h2>
            </div>
            <Link
              href="/proof"
              className="press-action inline-flex min-h-12 shrink-0 items-center gap-2 bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-soft"
            >
              Open proof &amp; rehearsal guide
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
    </HomeMotion>
  )
}
