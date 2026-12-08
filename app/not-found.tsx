import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function NotFoundPage() {
  return (
    <main id="main-content" className="grid min-h-[68vh] place-items-center bg-paper px-4 py-20 text-ink">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-muted">404 / no release here</p>
        <h1 className="mt-5 font-serif text-6xl font-normal leading-none text-ink">The shelf is empty.</h1>
        <p className="mt-6 text-base leading-7 text-ink/80">The release may have moved, or the address may be incomplete.</p>
        <Link
          href="/products"
          className="press-action mt-8 inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-soft"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Return to releases
        </Link>
      </div>
    </main>
  )
}
