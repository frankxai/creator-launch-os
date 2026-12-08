import type { Metadata } from "next"
import { ArrowUpRight, Check, Clock3, FlaskConical, LifeBuoy, Minus, RotateCcw } from "lucide-react"
import Image from "next/image"
import Link from "next/link"

import { KitWaitlistForm } from "@/components/kit-waitlist-form"
import { kitAvailability, offer, readCommerceRuntime } from "@/lib/commerce/config"
import { formatBytes, getKitSpecimens } from "@/lib/kit-catalog"
import { siteConfig } from "@/lib/site"
import { readWaitlistPublicState } from "@/lib/waitlist/store"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Commercial Kit",
  description: "What the free MIT core includes, what the Commercial Kit adds, actual files on disk, and the price-band waitlist.",
}

export default async function KitPage() {
  const availability = kitAvailability(readCommerceRuntime())
  const waitlistState = await readWaitlistPublicState()
  const specimens = getKitSpecimens()

  return (
    <main id="main-content">
      <section className="drafting-field border-b border-line bg-paper py-14 sm:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="min-w-0">
            <p className="eyebrow inline-flex flex-wrap items-center gap-2 text-signal-ink">
              <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
              {offer.title} · v{offer.version} · {offer.sku_id}
            </p>
            <h1 className="text-balance mt-5 font-serif text-5xl font-normal leading-[0.98] tracking-[-0.02em] text-ink sm:text-6xl">
              Free MIT core to deploy. Commercial Kit to launch with proof.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-ink/80 sm:text-lg sm:leading-8">
              {offer.promise} Price remains undecided until buyer price-band responses and owner sign-off complete.
            </p>
            <div className="mt-7 flex flex-wrap gap-4">
              <Link
                href="/proof"
                className="press-action inline-flex min-h-11 items-center border border-ink px-5 text-sm font-medium text-ink hover:bg-ink hover:text-paper"
              >
                Inspect 10-minute free proof
              </Link>
              <a
                href="#waitlist"
                className="press-action inline-flex min-h-11 items-center bg-ink px-5 text-sm font-medium text-paper hover:bg-ink-soft"
              >
                Join price-band waitlist
              </a>
            </div>
          </div>

          <div className="min-w-0 border border-line bg-paper-bright p-3">
            <Image
              src="/images/creator-launch-kit-cover.webp"
              alt="Creator Launch OS archival box, cream specimen sheets, crimson ribbon bookmark, and steel ruler"
              width={1200}
              height={896}
              priority
              loading="eager"
              className="h-auto w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-paper-bright py-14 sm:py-20">
        <div className="shell grid gap-6 lg:grid-cols-2">
          <article className="min-w-0 flex flex-col border border-line bg-paper p-7 sm:p-9" aria-labelledby="core-title">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <h2 id="core-title" className="font-serif text-3xl font-normal text-ink">{offer.core.name}</h2>
              <span className="shrink-0 whitespace-nowrap border border-ink/25 bg-paper-bright px-3 py-1 font-mono text-xs text-ink">
                {offer.core.license}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted">Yours to clone, modify, and ship with zero secrets or payment accounts.</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {offer.core.includes.map((item) => (
                <li key={item} className="flex gap-3 py-3.5 text-[15px] leading-6 text-ink/90">
                  <Check className="mt-1 size-4 shrink-0 text-ink" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <a
              href={siteConfig.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="press-action mt-8 inline-flex min-h-12 items-center justify-center gap-2 self-start border border-ink px-6 text-sm font-medium text-ink hover:bg-ink hover:text-paper"
            >
              Get the MIT source
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </article>

          <article className="min-w-0 flex flex-col border border-ink bg-ink p-7 text-paper sm:p-9" aria-labelledby="kit-title">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
              <h2 id="kit-title" className="font-serif text-3xl font-normal text-paper">{offer.kit.name}</h2>
              <span className="border border-paper/30 px-3 py-1 font-mono text-xs text-paper/85">
                Commercial terms
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-paper/75">
              For creators who want the 7-day print playbook, canonical manifest pack, merchant integration guide, Notion CSV/Markdown desk, and telemetry schema.
            </p>
            <ul className="mt-6 divide-y divide-paper/15 border-y border-paper/15">
              {offer.kit.includes.map((item) => (
                <li key={item} className="flex gap-3 py-3.5 text-[15px] leading-6 text-paper/95">
                  <Check className="mt-1 size-4 shrink-0 text-paper/85" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-xs text-paper/70">Not included / gated</p>
            <ul className="mt-2 space-y-2">
              {offer.kit.excludes.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-6 text-paper/75">
                  <Minus className="mt-1 size-4 shrink-0" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 border border-paper/25 bg-paper/5 p-5" data-kit-availability={availability.state}>
              {availability.state === "available" ? (
                <a
                  href={availability.checkoutUrl}
                  className="press-action inline-flex min-h-12 items-center gap-2 bg-paper px-6 text-sm font-medium text-ink hover:bg-paper-laid"
                >
                  Buy the Commercial Kit
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : availability.state === "test-rehearsal" ? (
                <div className="flex gap-3">
                  <FlaskConical className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-paper">Test rehearsal</p>
                    <p className="mt-1 text-sm leading-6 text-paper/75">
                      This deployment only accepts fixture orders. No payment is collected and nothing is sold here.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex gap-3">
                  <Clock3 className="mt-0.5 size-5 shrink-0 text-signal" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-paper">Available soon</p>
                    <p className="mt-1 text-sm leading-6 text-paper/75">
                      Checkout opens only after price lock, merchant selection, private storage, and one real-card order pass. Until then nothing here charges a card.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </article>
        </div>
      </section>

      <section id="waitlist" className="border-b border-line bg-paper py-14 sm:py-20">
        <div className="shell grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="min-w-0">
            <p className="eyebrow text-muted">Price discovery · open until locked</p>
            <h2 className="mt-3 font-serif text-4xl font-normal text-ink">
              Shape the launch price before checkout opens.
            </h2>
            <p className="mt-4 text-sm leading-7 text-ink/80">
              Instead of guessing a price tag, we collect four concrete fields—email, expected price band, role, and product goal—into persistent storage and lock the offer only after real buyer evidence arrives.
            </p>
            <p className="mt-4 text-sm leading-7 text-muted">
              Storage refuses submissions until Upstash KV or Supabase environment variables are connected on the host.
            </p>
          </div>
          <div className="min-w-0">
            <KitWaitlistForm initialState={waitlistState} />
          </div>
        </div>
      </section>

      <section id="inventory" className="border-b border-line bg-paper-bright py-14 sm:py-20">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-muted">Packaged artifact inventory</p>
              <h2 className="mt-2 font-serif text-4xl font-normal text-ink">Every file inside commercial/kit/</h2>
            </div>
            <p className="font-mono text-xs text-muted">
              Manifest: {offer.kit.contents_manifest} · {specimens.length} files
            </p>
          </div>

          <p className="mt-4 font-mono text-xs text-muted md:hidden">
            Scroll table sideways to inspect sizes and roles →
          </p>
          <div
            tabIndex={0}
            aria-label="Packaged Commercial Kit files table"
            className="mt-4 overflow-x-auto border border-line bg-paper md:mt-8"
          >
            <table className="w-full min-w-[640px] border-collapse text-left text-sm md:min-w-0">
              <thead>
                <tr className="border-b border-ink bg-paper-laid">
                  <th className="p-3 font-medium text-ink">Group</th>
                  <th className="p-3 font-medium text-ink">Repository path</th>
                  <th className="p-3 font-medium text-ink">Format</th>
                  <th className="p-3 font-medium text-ink">Size</th>
                  <th className="p-3 font-medium text-ink">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {specimens.map((item) => (
                  <tr key={item.path} className="align-top">
                    <td className="p-3 font-mono text-xs font-medium text-ink md:whitespace-nowrap">{item.group}</td>
                    <td className="md:max-w-[240px] lg:max-w-none p-3 [overflow-wrap:anywhere] font-mono text-xs text-ink">{item.path}</td>
                    <td className="p-3 text-muted">{item.format}</td>
                    <td className="p-3 font-mono text-xs text-muted whitespace-nowrap">{formatBytes(item.bytes)}</td>
                    <td className="p-3 text-ink/85">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="py-12 bg-paper">
        <div className="shell grid gap-8 sm:grid-cols-2">
          <div className="flex gap-3">
            <RotateCcw className="size-5 shrink-0 text-ink" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">Refunds (draft policy)</p>
              <p className="mt-1 text-sm leading-6 text-muted">
                When checkout opens, the draft refund policy allows a full refund within {offer.refund.window_days} days of purchase with no reason required (pending final owner selection between a 14-day or 30-day window). A refund automatically revokes entitlement access.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <LifeBuoy className="size-5 shrink-0 text-ink" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-ink">Support boundary</p>
              <p className="mt-1 text-sm leading-6 text-muted">
                Free core questions go to{" "}
                <a className="underline decoration-line underline-offset-4 hover:decoration-ink" href={offer.support.free_core_channel} target="_blank" rel="noreferrer">
                  GitHub issues
                </a>
                . Commercial Kit buyers receive written answers about the kit&apos;s contents; custom engineering is out of scope.
              </p>
            </div>
          </div>
        </div>
        <div className="shell mt-8">
          <Link href="/products" className="text-sm font-medium text-ink/85 hover:text-ink hover:underline underline-offset-4">
            See the sample storefront catalog →
          </Link>
        </div>
      </section>
    </main>
  )
}
