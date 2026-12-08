"use client"

import { useState } from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"

import { PRICE_BANDS, WAITLIST_ROLES, type PriceBand, type WaitlistPublicState, type WaitlistReceipt, type WaitlistRole } from "@/lib/waitlist/types"

export function KitWaitlistForm({ initialState }: { initialState: WaitlistPublicState }) {
  const [email, setEmail] = useState("")
  const [priceBand, setPriceBand] = useState<PriceBand | "">("")
  const [role, setRole] = useState<WaitlistRole | "">("")
  const [reason, setReason] = useState("")
  const [consent, setConsent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [receipt, setReceipt] = useState<WaitlistReceipt | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          priceBand,
          role,
          reason,
          consent,
          source: "/kit",
        }),
      })
      const payload = (await response.json()) as Partial<WaitlistReceipt> & {
        ok?: boolean
        state?: string
        detail?: string
      }

      if (!response.ok || !payload.ok) {
        setError(payload.detail ?? "Could not save your waitlist signal. Nothing was stored.")
        return
      }

      setReceipt(payload as WaitlistReceipt)
    } catch {
      setError("Network error while contacting /api/waitlist. Nothing was stored.")
    } finally {
      setSubmitting(false)
    }
  }

  if (receipt) {
    return (
      <div className="border border-ink bg-paper-bright p-6 sm:p-8" role="status" aria-live="polite">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden="true" />
          <div>
            <p className="font-mono text-xs text-muted">Signal recorded · {receipt.adapter}</p>
            <h3 className="mt-2 font-serif text-3xl text-ink">
              Saved at position {receipt.position}.
            </h3>
            <p className="mt-3 text-sm leading-6 text-ink/80">
              Your email and price-band response are stored for {receipt.skuId}. Nothing is logged in plaintext or returned on public endpoints.
            </p>
            <p className="mt-3 font-mono text-xs text-muted">
              Recorded at {receipt.recordedAt}
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 border border-ink/20 bg-paper-bright p-6 sm:p-8">
      <div className="border-b border-line pb-4">
        <p className="font-mono text-xs text-signal-ink">Price-band demand capture · 4 fields</p>
        <h3 className="mt-2 font-serif text-3xl text-ink">Request Commercial Kit access</h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          The kit price remains undecided until buyer price-band responses and owner sign-off complete.
          {initialState.publicCount !== null ? ` ${initialState.publicCount} responses recorded so far.` : ""}
        </p>
      </div>

      {!initialState.configured ? (
        <div
          className="border-l-2 border-signal bg-paper-laid p-4 text-sm leading-6 text-ink"
          data-waitlist-storage="unconfigured"
        >
          <p className="font-semibold text-ink">Waitlist storage is not provisioned on this deployment</p>
          <p className="mt-1 text-ink/80">
            This endpoint fails closed (<code className="font-mono text-xs">503 storage_unconfigured</code>) until Upstash KV or Supabase environment variables are connected. Submitting below will report that 503 check rather than pretending to save.
          </p>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block space-y-2 sm:col-span-2">
          <span className="block text-sm font-medium text-ink">1. Email address</span>
          <input
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@domain.com"
            className="min-h-11 w-full border border-ink/30 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-focus"
          />
        </label>

        <fieldset className="space-y-2.5 sm:col-span-2">
          <legend className="text-sm font-medium text-ink">
            2. What price band feels fair for the Commercial Kit?
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {PRICE_BANDS.map((band) => {
              const selected = priceBand === band.value
              return (
                <button
                  key={band.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPriceBand(band.value)}
                  className={`press-action min-h-11 border px-3.5 py-2 text-left text-sm transition-colors ${
                    selected
                      ? "border-ink bg-ink font-medium text-paper"
                      : "border-line bg-paper text-ink/85 hover:border-ink"
                  }`}
                >
                  {band.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-2.5 sm:col-span-2">
          <legend className="text-sm font-medium text-ink">3. Which role fits best?</legend>
          <div className="flex flex-wrap gap-2">
            {WAITLIST_ROLES.map((item) => {
              const selected = role === item.value
              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setRole(item.value)}
                  className={`press-action min-h-11 border px-3.5 py-2 text-sm transition-colors ${
                    selected
                      ? "border-ink bg-ink font-medium text-paper"
                      : "border-line bg-paper text-ink/85 hover:border-ink"
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="block space-y-2 sm:col-span-2">
          <span className="block text-sm font-medium text-ink">
            4. What digital product are you shipping?
          </span>
          <textarea
            required
            minLength={4}
            maxLength={400}
            rows={3}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Example: A Next.js CLI + skill pack for designers, selling one-time."
            className="w-full border border-ink/30 bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:border-focus"
          />
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm leading-6 text-ink/85">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="mt-1 size-4 accent-ink"
        />
        <span>
          Notify me when Commercial Kit checkout opens. My email and answers stay scoped to Creator Launch OS (<code className="font-mono text-xs">sku_creator_launch_os_v1</code>).
        </span>
      </label>

      {error ? (
        <div
          role="alert"
          aria-label="Waitlist submission error"
          className="flex items-start gap-2.5 border-l-2 border-signal bg-paper-laid p-3.5 text-sm text-ink"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
        <button
          type="submit"
          disabled={submitting || !priceBand || !role}
          className="press-action inline-flex min-h-12 items-center justify-center bg-ink px-6 text-sm font-medium text-paper transition-colors hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-55"
        >
          {submitting ? "Submitting..." : "Submit waitlist response"}
        </button>
        <span className="font-mono text-xs text-muted">
          Adapter: {initialState.adapter}
        </span>
      </div>
    </form>
  )
}
