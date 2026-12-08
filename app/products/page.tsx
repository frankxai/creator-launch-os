import type { Metadata } from "next"

import { ProductExplorer } from "@/components/product-explorer"
import { products } from "@/lib/products"

export const metadata: Metadata = {
  title: "Releases",
  description: "Browse the sample digital releases included with Creator Launch OS.",
}

export default function ProductsPage() {
  return (
    <main id="main-content" className="py-14 sm:py-20">
      <div className="shell">
        <div className="max-w-4xl">
          <p className="eyebrow inline-flex items-center gap-2 text-signal-ink">
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
            Sample release library
          </p>
          <h1 className="text-balance mt-5 font-serif text-5xl font-normal leading-[0.98] tracking-[-0.02em] text-ink sm:text-6xl">
            Products with enough detail to make a decision.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-ink/80 sm:text-lg sm:leading-8">
            Each sample release explains its format, delivery method, contents, outcomes, and update date before asking for a purchase. Replace these entries in <code className="bg-paper-laid px-1.5 py-0.5 font-mono text-xs">lib/products.ts</code>.
          </p>
        </div>
        <div className="mt-12">
          <ProductExplorer products={products} />
        </div>
      </div>
    </main>
  )
}
