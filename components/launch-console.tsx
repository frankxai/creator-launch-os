import { Check, Circle, FileCheck2 } from "lucide-react"

const rehearsalSteps = [
  { label: "order.paid HMAC verified", detail: "Entitlement ent_fixture_01 active", done: true },
  { label: "Signed ZIP download matched", detail: "SHA-256 matches kit receipt.json", done: true },
  { label: "order.refunded processed", detail: "Delivery link returns 410 E_REVOKED", done: true },
  { label: "Live merchant & price lock", detail: "Awaiting owner decision in offer.facts.json", done: false },
] as const

export function LaunchConsole() {
  return (
    <div className="register-plate border border-ink bg-ink text-paper shadow-[0_24px_60px_rgba(34,31,27,0.14)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper/15 px-5 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <FileCheck2 className="size-4 shrink-0 text-paper/80" aria-hidden="true" />
          <span className="[overflow-wrap:anywhere] font-mono text-xs text-paper/85">Rehearsal specimen · sku_creator_launch_os_v1</span>
        </div>
        <span className="shrink-0 border border-paper/25 px-2.5 py-0.5 font-mono text-[11px] text-paper/80">
          Demo data
        </span>
      </div>

      <div className="poster-grid p-4 sm:p-5">
        <div className="border-b border-paper/15 pb-4">
          <p className="font-serif text-2xl leading-tight text-paper sm:text-3xl">
            Checkout to delivery to revocation
          </p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
            <p className="max-w-xs text-sm leading-6 text-paper/75">
              Same HMAC state machine run by <code className="bg-paper/10 px-1.5 py-0.5 font-mono text-xs text-paper">pnpm commerce:rehearse</code>.
            </p>
            <span className="font-mono text-xs text-paper/90">Test mode · Net $0</span>
          </div>
        </div>

        <ol className="divide-y divide-paper/15">
          {rehearsalSteps.map((step) => (
            <li key={step.label} className="flex items-start gap-3 py-2.5">
              <span className="mt-0.5 grid size-5 shrink-0 place-items-center border border-paper/25">
                {step.done ? (
                  <Check className="size-3.5 text-paper" aria-hidden="true" />
                ) : (
                  <Circle className="size-2.5 fill-signal text-signal" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-paper">{step.label}</span>
                <span className="mt-0.5 block text-xs text-paper/70">{step.detail}</span>
              </span>
              <span className="font-mono text-[11px] text-paper/75">
                {step.done ? "Verified" : "Gated"}
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-3 border-t border-paper/15 pt-3 [overflow-wrap:anywhere] font-mono text-[11px] text-paper/70">
          Receipt marker: TEST_REHEARSAL_PASSED_NOT_A_SALE
        </div>
      </div>
    </div>
  )
}
