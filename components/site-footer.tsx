import Link from "next/link"

import { siteConfig } from "@/lib/site"

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-paper-laid">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:items-start">
        <div>
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="inline-block size-2 rounded-full bg-signal" />
            <p className="eyebrow text-muted">GenCreator · Creator Launch OS</p>
          </div>
          <p className="mt-4 max-w-md font-serif text-3xl leading-[1.08] text-ink">
            From source to signed edition.
          </p>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted">
            Free MIT Next.js 16 storefront with inspectable HMAC webhook fulfillment, SHA-256 delivery proof, and explicit human payment gates.
          </p>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-mono text-xs text-muted">Product path</p>
          <ul className="space-y-2 text-ink/85">
            <li>
              <Link href="/proof" className="hover:text-ink hover:underline underline-offset-4">
                10-minute free proof &amp; ShipFast comparison
              </Link>
            </li>
            <li>
              <Link href="/kit" className="hover:text-ink hover:underline underline-offset-4">
                Commercial Kit &amp; price-band waitlist
              </Link>
            </li>
            <li>
              <Link href="/products" className="hover:text-ink hover:underline underline-offset-4">
                Sample release catalog
              </Link>
            </li>
            <li>
              <Link href="/studio" className="hover:text-ink hover:underline underline-offset-4">
                Sample studio view
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 text-sm">
          <p className="font-mono text-xs text-muted">Agent &amp; verification</p>
          <ul className="space-y-2 text-ink/85">
            <li>
              <a href="/delivery-proof/index.html" className="hover:text-ink hover:underline underline-offset-4">
                Browser SHA-256 workbench
              </a>
            </li>
            <li>
              <a href="/delivery-proof/delivery-proof.pdf" download className="hover:text-ink hover:underline underline-offset-4">
                Delivery proof PDF (A5)
              </a>
            </li>
            <li>
              <a href="/delivery-proof/verification-skill.zip" download className="hover:text-ink hover:underline underline-offset-4">
                Verification skill (ZIP)
              </a>
            </li>
            <li>
              <a href="/agent-manifest.json" className="hover:text-ink hover:underline underline-offset-4">
                Agent manifest JSON
              </a>
            </li>
            <li>
              {siteConfig.email ? (
                <a className="font-medium underline decoration-line underline-offset-4" href={`mailto:${siteConfig.email}`}>
                  {siteConfig.email}
                </a>
              ) : (
                <a
                  className="font-medium underline decoration-line underline-offset-4"
                  href={siteConfig.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Source repository (MIT)
                </a>
              )}
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
