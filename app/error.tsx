"use client"

import { RotateCcw } from "lucide-react"

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main-content" className="grid min-h-[68vh] place-items-center bg-paper px-4 py-20 text-ink">
      <div className="max-w-xl text-center">
        <p className="eyebrow text-muted">Release interrupted</p>
        <h1 className="mt-5 font-serif text-5xl font-normal leading-tight text-ink">This page did not finish loading.</h1>
        <p className="mt-5 text-base leading-7 text-ink/80">Try the request once more. If it repeats, check the deployment logs before changing the interface.</p>
        <button
          type="button"
          onClick={reset}
          className="press-action mt-8 inline-flex min-h-12 items-center gap-2 bg-ink px-6 text-sm font-medium text-paper hover:bg-ink-soft"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    </main>
  )
}
