import { ArrowUpRight } from "lucide-react"
import Link from "next/link"

import { siteConfig } from "@/lib/site"

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-paper">
      <div className="shell flex min-h-18 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4">
        <Link href="/" className="group inline-flex items-center gap-3" aria-label="GenCreator — Creator Launch OS home">
          <span
            aria-hidden="true"
            className="inline-block size-2.5 shrink-0 bg-ink transition-transform duration-200 group-hover:scale-110"
          />
          <span>
            <span className="block text-[15px] font-medium leading-none tracking-[-0.01em] text-ink">
              {siteConfig.name} <span className="text-muted">/</span> {siteConfig.productName}
            </span>
            <span className="mt-1 block font-mono text-[11px] text-muted">
              MIT core + Commercial Kit
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-4 sm:gap-6">
          {siteConfig.navigation.map((item) => {
            const isExternal = item.href.startsWith("http")
            return (
              <Link
                key={item.label}
                href={item.href}
                className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-ink/80 transition-colors hover:text-ink"
                {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
              >
                {item.label}
                {isExternal ? <ArrowUpRight className="size-3.5" aria-hidden="true" /> : null}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
