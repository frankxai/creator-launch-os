export const PRICE_BANDS = [
  { value: "free-only", label: "Free MIT core only ($0)" },
  { value: "under-25", label: "Under $25" },
  { value: "25-99", label: "$25 – $99" },
  { value: "100-299", label: "$100 – $299" },
  { value: "300-999", label: "$300 – $999" },
  { value: "over-1000", label: "$1,000+" },
  { value: "company-pays", label: "Company / team budget" },
] as const

export type PriceBand = (typeof PRICE_BANDS)[number]["value"]

export const WAITLIST_ROLES = [
  { value: "indie-ai-builder", label: "Indie AI builder" },
  { value: "developer-engineer", label: "Developer / engineer" },
  { value: "creator-author", label: "Creator / author" },
  { value: "studio-agency", label: "Product studio / agency" },
  { value: "other", label: "Other" },
] as const

export type WaitlistRole = (typeof WAITLIST_ROLES)[number]["value"]

export type WaitlistAdapterKind = "upstash-kv" | "supabase" | "memory-test" | "unconfigured"

export interface WaitlistSubmissionInput {
  email: string
  priceBand: PriceBand
  role: WaitlistRole
  reason: string
  consent: boolean
  source?: string
}

export interface WaitlistStoredSignal {
  skuId: string
  emailHash: string
  email: string
  priceBand: PriceBand
  role: WaitlistRole
  reason: string
  source: string
  position: number
  createdAt: string
  consent: true
}

export interface WaitlistPublicState {
  ok: true
  configured: boolean
  adapter: WaitlistAdapterKind
  skuId: string
  /** Withheld below PUBLIC_COUNT_THRESHOLD (10) so counts are never inflated or embarrassing. */
  publicCount: number | null
  priceState: string
  merchantState: string
}

export interface WaitlistReceipt {
  ok: true
  saved: true
  adapter: Exclude<WaitlistAdapterKind, "unconfigured">
  skuId: string
  position: number
  recordedAt: string
}
