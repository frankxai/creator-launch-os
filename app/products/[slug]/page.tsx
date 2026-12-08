import type { Metadata } from "next"
import { ArrowLeft, ArrowRight, Check, Clock3, PackageCheck } from "lucide-react"
import Link from "next/link"
import { notFound } from "next/navigation"

import { getCheckoutHref, hasLiveCheckout } from "@/lib/checkout"
import { formatPrice, getProduct, products } from "@/lib/products"
import { cn } from "@/lib/utils"

type ProductPageProps = {
  params: Promise<{ slug: string }>
}

const editionSurfaces = {
  coral: "bg-paper-laid text-ink border border-line",
  acid: "bg-paper-deep text-ink border border-line",
  blue: "bg-ink text-paper border border-ink",
} as const

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }))
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = getProduct(slug)

  if (!product) {
    return { title: "Release not found" }
  }

  return {
    title: product.title,
    description: product.description,
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = getProduct(slug)

  if (!product) {
    notFound()
  }

  const checkoutHref = getCheckoutHref(product.slug)
  const isLiveCheckout = hasLiveCheckout(product.slug)
  const isInverse = product.accent === "blue"

  return (
    <main id="main-content">
      <section className="border-b border-line py-6">
        <div className="shell">
          <Link href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-ink/75 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" />
            All sample releases
          </Link>
        </div>
      </section>

      <section className="border-b border-line">
        <div className="shell grid gap-10 py-12 sm:py-16 lg:grid-cols-[0.92fr_1.08fr] lg:items-stretch">
          <div className={cn("relative flex min-h-[390px] flex-col justify-between overflow-hidden p-7 sm:p-9", editionSurfaces[product.accent])}>
            <div className="flex items-start justify-between gap-5">
              <span className={cn("inline-flex items-center gap-2 font-mono text-xs", isInverse ? "text-paper/85" : "text-ink/80")}>
                <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
                Sample edition {product.edition}
              </span>
              <span className={cn("border px-3 py-1 font-mono text-xs", isInverse ? "border-paper/25 text-paper/85" : "border-ink/20 text-ink")}>
                {product.category}
              </span>
            </div>
            <div>
              <p className={cn("font-mono text-xs", isInverse ? "text-paper/75" : "text-muted")}>{product.format}</p>
              <h1 className="text-balance mt-3 max-w-xl font-serif text-5xl font-normal leading-[0.95] sm:text-6xl">
                {product.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-col justify-between py-2 lg:py-4">
            <div>
              <p className="font-mono text-xs text-muted">{product.eyebrow}</p>
              <p className="text-balance mt-4 font-serif text-3xl font-normal leading-tight text-ink sm:text-4xl">
                {product.description}
              </p>
              <p className="mt-6 max-w-2xl text-base leading-8 text-ink/80">{product.longDescription}</p>
            </div>

            <div className="mt-10 border-t border-line pt-6">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="font-mono text-xs text-muted">Sample one-time price</p>
                  <p className="mt-1 text-4xl font-semibold tracking-tight text-ink">{formatPrice(product.price)}</p>
                </div>
                <Link
                  href={checkoutHref}
                  className="press-action inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-soft"
                >
                  {isLiveCheckout ? "Buy this release" : "Preview checkout"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
              {!isLiveCheckout ? (
                <p className="mt-4 text-xs leading-5 text-muted">
                  Demo mode is active. No payment is collected until a checkout URL is configured.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-paper-bright py-14 sm:py-20">
        <div className="shell grid gap-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow text-muted">Inside the sample release</p>
            <h2 className="mt-3 font-serif text-3xl font-normal text-ink sm:text-4xl">Everything listed. Nothing implied.</h2>
            <ul className="mt-7 divide-y divide-line border-y border-line">
              {product.includes.map((item) => (
                <li key={item} className="flex items-center gap-3 py-4 text-[15px] text-ink/90">
                  <Check className="size-4 shrink-0 text-ink" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="eyebrow text-muted">Intended outcome</p>
            <h2 className="mt-3 font-serif text-3xl font-normal text-ink sm:text-4xl">The work this should change.</h2>
            <ol className="mt-7 space-y-4">
              {product.outcomes.map((outcome, index) => (
                <li key={outcome} className="grid grid-cols-[36px_1fr] gap-4 border-b border-line pb-4">
                  <span className="font-mono text-xs text-muted">0{index + 1}</span>
                  <span className="text-[15px] leading-7 text-ink/85">{outcome}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-12">
        <div className="shell grid gap-6 sm:grid-cols-3">
          <div className="flex gap-3">
            <PackageCheck className="size-5 text-ink" aria-hidden="true" />
            <div><p className="text-sm font-semibold text-ink">Delivery</p><p className="mt-1 text-sm text-muted">{product.delivery}</p></div>
          </div>
          <div className="flex gap-3">
            <Clock3 className="size-5 text-ink" aria-hidden="true" />
            <div><p className="text-sm font-semibold text-ink">Sample date</p><p className="mt-1 text-sm text-muted">{product.updatedAt}</p></div>
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">License</p>
            <p className="mt-1 text-sm text-muted">MIT sample catalog item</p>
          </div>
        </div>
      </section>
    </main>
  )
}
