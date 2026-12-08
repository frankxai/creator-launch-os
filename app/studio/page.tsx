import type { Metadata } from "next"
import { ArrowRight, Check, Circle, FileText, TrendingUp } from "lucide-react"
import Link from "next/link"

import { products } from "@/lib/products"

export const metadata: Metadata = {
  title: "Release Studio",
  description: "The sample operations view included with Creator Launch OS.",
}

const readiness = [
  { label: "Product page", state: "Ready" },
  { label: "Delivery test", state: "Ready" },
  { label: "Checkout", state: "Demo" },
  { label: "Launch note", state: "Draft" },
] as const

const tasks = [
  "Connect the production checkout URL",
  "Replace sample customer questions",
  "Run the clean-account delivery rehearsal",
] as const

export default function StudioPage() {
  return (
    <main id="main-content" className="bg-ink py-12 text-paper sm:py-20">
      <div className="shell">
        <div className="flex flex-col gap-7 border-b border-paper/15 pb-9 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="size-4 text-signal" aria-hidden="true" />
              <p className="eyebrow text-paper/75">Sample operations view</p>
            </div>
            <h1 className="text-balance mt-5 font-serif text-5xl font-normal tracking-[-0.02em] text-paper sm:text-6xl">
              Release Studio
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-paper/75">
              A compact view of readiness, sample products, and next actions. All metrics below are explicitly labeled demo data.
            </p>
          </div>
          <Link href="/products" className="press-action inline-flex min-h-12 items-center gap-2 bg-paper px-6 text-sm font-medium text-ink hover:bg-paper-laid">
            Open sample catalog
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <Link href="/studio/templates" className="mt-8 flex min-h-24 flex-wrap items-center justify-between gap-4 border border-paper/25 bg-paper/5 p-6 transition-colors hover:border-paper">
          <div>
            <p className="text-lg font-medium text-paper">Explore the template atelier</p>
            <p className="mt-2 text-sm text-paper/75">Six interactive composition studies and exportable v0 briefs.</p>
          </div>
          <ArrowRight className="size-5 text-paper/75" aria-hidden="true" />
        </Link>

        <div className="grid gap-5 py-8 sm:grid-cols-3">
          {[
            { value: "3", label: "Sample releases" },
            { value: "92%", label: "Demo readiness" },
            { value: "0", label: "Live transactions" },
          ].map((metric) => (
            <div key={metric.label} className="border-l border-paper/20 pl-5">
              <p className="font-mono text-4xl text-paper">{metric.value}</p>
              <p className="mt-2 font-mono text-xs text-paper/70">{metric.label}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="border border-paper/20 bg-paper/5 p-5 sm:p-7">
            <div className="flex items-center justify-between gap-5">
              <div>
                <p className="eyebrow text-paper/70">Current sample release</p>
                <h2 className="mt-3 font-serif text-3xl font-normal text-paper">The Systems Field Guide</h2>
              </div>
              <span className="border border-paper/30 bg-paper px-3 py-1 font-mono text-xs font-medium text-ink">Demo</span>
            </div>
            <div className="mt-7 divide-y divide-paper/15 border-y border-paper/15">
              {readiness.map((item) => (
                <div key={item.label} className="flex items-center gap-3 py-4">
                  {item.state === "Ready" ? (
                    <Check className="size-4 text-paper" aria-hidden="true" />
                  ) : (
                    <Circle className="size-3.5 fill-signal text-signal" aria-hidden="true" />
                  )}
                  <span className="flex-1 text-sm text-paper/85">{item.label}</span>
                  <span className="font-mono text-xs text-paper/75">{item.state}</span>
                </div>
              ))}
            </div>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              {products.map((product) => (
                <Link key={product.slug} href={`/products/${product.slug}`} className="border border-paper/15 p-4 transition-colors hover:border-paper/45">
                  <p className="font-mono text-xs text-paper/70">Edition {product.edition}</p>
                  <p className="mt-2 text-sm font-medium leading-5 text-paper">{product.title}</p>
                </Link>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <section className="bg-paper p-5 text-ink sm:p-7">
              <div className="flex items-center gap-3">
                <TrendingUp className="size-5 text-ink" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-ink">Next consequential work</h2>
              </div>
              <ol className="mt-5 divide-y divide-line border-y border-line">
                {tasks.map((task, index) => (
                  <li key={task} className="grid grid-cols-[28px_1fr] gap-3 py-4 text-sm leading-6 text-ink/85">
                    <span className="font-mono text-xs text-muted">0{index + 1}</span>
                    {task}
                  </li>
                ))}
              </ol>
            </section>
            <section className="border border-paper/20 p-5 sm:p-7">
              <p className="eyebrow text-paper/70">Activation event</p>
              <p className="mt-4 font-serif text-3xl font-normal text-paper">A buyer opens the verified delivery.</p>
              <p className="mt-4 text-sm leading-6 text-paper/75">
                Track <code className="bg-paper/10 px-1.5 py-0.5 font-mono text-xs text-paper">delivery_opened</code> rather than page views, using <code className="bg-paper/10 px-1.5 py-0.5 font-mono text-xs text-paper">06-funnel-telemetry.schema.json</code>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
