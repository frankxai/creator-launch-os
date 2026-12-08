import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { cn } from "@/lib/utils"
import { formatPrice, type Product } from "@/lib/products"

const editionSurfaces = {
  coral: "bg-paper-laid text-ink border-b border-line",
  acid: "bg-paper-deep text-ink border-b border-line",
  blue: "bg-ink text-paper border-b border-ink",
} as const

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const isInverse = product.accent === "blue"

  return (
    <article
      className={cn(
        "group grid overflow-hidden border border-ink/20 bg-paper-bright transition-colors hover:border-ink",
        priority ? "lg:col-span-2 md:grid-cols-[0.9fr_1.1fr]" : "grid-rows-[auto_1fr]",
      )}
    >
      <Link
        href={`/products/${product.slug}`}
        aria-label={`Open ${product.title}`}
        className={cn(
          "relative flex min-h-60 flex-col justify-between overflow-hidden p-5 sm:p-6",
          editionSurfaces[product.accent],
          priority && "md:border-b-0 md:border-r md:border-line",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <span className={cn("inline-flex items-center gap-2 font-mono text-xs", isInverse ? "text-paper/85" : "text-ink/80")}>
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
            Sample edition {product.edition}
          </span>
          <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </div>
        <div className="mt-8">
          <span className={cn("font-mono text-xs", isInverse ? "text-paper/75" : "text-muted")}>{product.format}</span>
          <p className="mt-2 max-w-sm font-serif text-4xl leading-[0.98] sm:text-[2.75rem]">{product.title}</p>
        </div>
      </Link>

      <div className="flex flex-col justify-between p-5 sm:p-6">
        <div>
          <p className="font-mono text-xs text-muted">{product.eyebrow}</p>
          <p className="mt-3 text-[15px] leading-7 text-ink/85">{product.description}</p>
        </div>
        <div className="mt-8 flex items-end justify-between gap-4 border-t border-line pt-4">
          <div>
            <p className="font-mono text-xs text-muted">Sample price</p>
            <p className="mt-1 text-xl font-semibold text-ink">{formatPrice(product.price)}</p>
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="press-action inline-flex min-h-11 items-center border border-ink px-4 py-2 text-sm font-medium text-ink hover:bg-ink hover:text-paper"
          >
            Inspect release
          </Link>
        </div>
      </div>
    </article>
  )
}
