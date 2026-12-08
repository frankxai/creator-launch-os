import { createHash } from "node:crypto"
import offer from "@/offer.facts.json"
import {
  PRICE_BANDS,
  WAITLIST_ROLES,
  type PriceBand,
  type WaitlistAdapterKind,
  type WaitlistPublicState,
  type WaitlistReceipt,
  type WaitlistRole,
  type WaitlistStoredSignal,
  type WaitlistSubmissionInput,
} from "./types"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PUBLIC_COUNT_THRESHOLD = 10

export type EnvMap = Record<string, string | undefined>

export interface WaitlistRuntime {
  configured: boolean
  adapter: WaitlistAdapterKind
  kvUrl: string | null
  kvToken: string | null
  supabaseUrl: string | null
  supabaseKey: string | null
  reason: string | null
}

export interface WaitlistStore {
  readonly adapter: Exclude<WaitlistAdapterKind, "unconfigured">
  getCount(skuId: string): Promise<number>
  saveSignal(signal: Omit<WaitlistStoredSignal, "position">): Promise<{ position: number }>
}

export class WaitlistValidationError extends Error {
  constructor(
    readonly field: string,
    message: string,
  ) {
    super(message)
    this.name = "WaitlistValidationError"
  }
}

export class WaitlistStorageError extends Error {
  constructor(
    readonly code: "storage_unconfigured" | "storage_unavailable",
    message: string,
  ) {
    super(message)
    this.name = "WaitlistStorageError"
  }
}

function cleanUrl(value: string | undefined) {
  const candidate = value?.trim()
  if (!candidate) return null
  try {
    const parsed = new URL(candidate)
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") && !parsed.username && !parsed.password) {
      return parsed.toString().replace(/\/$/, "")
    }
    return null
  } catch {
    return null
  }
}

function cleanSecret(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed && trimmed.length >= 8 ? trimmed : null
}

export function hashEmail(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase(), "utf8").digest("hex")
}

export function readWaitlistRuntime(env: EnvMap = process.env): WaitlistRuntime {
  const kvUrl = cleanUrl(env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL)
  const kvToken = cleanSecret(env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN)
  if (kvUrl && kvToken) {
    return {
      configured: true,
      adapter: "upstash-kv",
      kvUrl,
      kvToken,
      supabaseUrl: null,
      supabaseKey: null,
      reason: null,
    }
  }

  const supabaseUrl = cleanUrl(env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL)
  const supabaseKey = cleanSecret(env.SUPABASE_SERVICE_ROLE_KEY)
  if (supabaseUrl && supabaseKey) {
    return {
      configured: true,
      adapter: "supabase",
      kvUrl: null,
      kvToken: null,
      supabaseUrl,
      supabaseKey,
      reason: null,
    }
  }

  const mode = env.WAITLIST_MODE?.trim().toLowerCase()
  if (mode === "test") {
    if (env.VERCEL_ENV === "production") {
      return {
        configured: false,
        adapter: "unconfigured",
        kvUrl: null,
        kvToken: null,
        supabaseUrl: null,
        supabaseKey: null,
        reason: "WAITLIST_MODE=test is refused on a production deployment",
      }
    }
    return {
      configured: true,
      adapter: "memory-test",
      kvUrl: null,
      kvToken: null,
      supabaseUrl: null,
      supabaseKey: null,
      reason: null,
    }
  }

  return {
    configured: false,
    adapter: "unconfigured",
    kvUrl: null,
    kvToken: null,
    supabaseUrl: null,
    supabaseKey: null,
    reason:
      "Waitlist persistence is not configured. Set UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL + KV_REST_API_TOKEN) or SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY.",
  }
}

export function validateWaitlistPayload(raw: unknown): WaitlistSubmissionInput {
  if (!raw || typeof raw !== "object") {
    throw new WaitlistValidationError("body", "Request body must be a JSON object")
  }
  const input = raw as Record<string, unknown>

  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : ""
  if (!email || email.length > 320 || !EMAIL_RE.test(email)) {
    throw new WaitlistValidationError("email", "Enter a valid email address.")
  }

  const allowedBands = new Set<string>(PRICE_BANDS.map((band) => band.value))
  const priceBand = typeof input.priceBand === "string" ? input.priceBand.trim() : ""
  if (!allowedBands.has(priceBand)) {
    throw new WaitlistValidationError("priceBand", "Select the price band you expect.")
  }

  const allowedRoles = new Set<string>(WAITLIST_ROLES.map((role) => role.value))
  const role = typeof input.role === "string" ? input.role.trim() : ""
  if (!allowedRoles.has(role)) {
    throw new WaitlistValidationError("role", "Select your role.")
  }

  const reason = typeof input.reason === "string" ? input.reason.trim().slice(0, 400) : ""
  if (reason.length < 4) {
    throw new WaitlistValidationError("reason", "Tell us in a few words what product you plan to launch.")
  }

  if (input.consent !== true) {
    throw new WaitlistValidationError("consent", "Confirm email consent before joining.")
  }

  const source =
    typeof input.source === "string" && input.source.trim().startsWith("/")
      ? input.source.trim().slice(0, 120)
      : "/kit"

  return {
    email,
    priceBand: priceBand as PriceBand,
    role: role as WaitlistRole,
    reason,
    consent: true,
    source,
  }
}

export function createMemoryWaitlistStore(): WaitlistStore {
  const positions = new Map<string, number>()
  const signals = new Map<string, WaitlistStoredSignal>()
  const counts = new Map<string, number>()

  return {
    adapter: "memory-test",
    async getCount(skuId: string) {
      return counts.get(skuId) ?? 0
    },
    async saveSignal(signal) {
      const composite = `${signal.skuId}:${signal.emailHash}`
      const existing = positions.get(composite)
      const position = existing ?? (counts.get(signal.skuId) ?? 0) + 1
      if (!existing) {
        positions.set(composite, position)
        counts.set(signal.skuId, position)
      }
      signals.set(composite, { ...signal, position })
      return { position }
    },
  }
}

export function createUpstashWaitlistStore(
  url: string,
  token: string,
  fetcher: typeof fetch = fetch,
): WaitlistStore {
  const key = (skuId: string, suffix: string) => `waitlist:${skuId}:${suffix}`

  async function command(parts: unknown[]): Promise<unknown> {
    let res: Response
    try {
      res = await fetcher(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(parts),
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      })
    } catch {
      throw new WaitlistStorageError("storage_unavailable", "KV request timed out or failed")
    }
    if (!res.ok) {
      throw new WaitlistStorageError("storage_unavailable", `KV request failed (${res.status})`)
    }
    let body: { result?: unknown; error?: string }
    try {
      body = (await res.json()) as { result?: unknown; error?: string }
    } catch {
      throw new WaitlistStorageError("storage_unavailable", "KV returned an invalid JSON response")
    }
    if (body.error) {
      throw new WaitlistStorageError("storage_unavailable", "KV returned a storage error")
    }
    return body.result
  }

  return {
    adapter: "upstash-kv",
    async getCount(skuId: string) {
      const raw = await command(["get", key(skuId, "count")])
      return raw ? Number(raw) : 0
    },
    async saveSignal(signal) {
      const existing = await command(["hget", key(signal.skuId, "positions"), signal.emailHash])
      const position = existing
        ? Number(existing)
        : Number(await command(["incr", key(signal.skuId, "count")]))
      if (!existing) {
        await command(["hset", key(signal.skuId, "positions"), signal.emailHash, String(position)])
      }
      const record: WaitlistStoredSignal = { ...signal, position }
      await command(["hset", key(signal.skuId, "signals"), signal.emailHash, JSON.stringify(record)])
      return { position }
    },
  }
}

export function createSupabaseWaitlistStore(
  url: string,
  serviceRoleKey: string,
  fetcher: typeof fetch = fetch,
): WaitlistStore {
  const tableEndpoint = `${url}/rest/v1/waitlist_signals`
  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    "Content-Type": "application/json",
  }

  return {
    adapter: "supabase",
    async getCount(skuId: string) {
      let res: Response
      try {
        res = await fetcher(`${tableEndpoint}?sku_id=eq.${encodeURIComponent(skuId)}&select=id`, {
          method: "HEAD",
          headers: { ...headers, Prefer: "count=exact" },
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        })
      } catch {
        throw new WaitlistStorageError("storage_unavailable", "Supabase count request timed out or failed")
      }
      if (!res.ok) {
        throw new WaitlistStorageError("storage_unavailable", `Supabase count failed (${res.status})`)
      }
      const range = res.headers.get("content-range")
      const total = range?.split("/")[1]
      const parsed = total ? Number.parseInt(total, 10) : 0
      return Number.isFinite(parsed) ? parsed : 0
    },
    async saveSignal(signal) {
      let upsertRes: Response
      try {
        upsertRes = await fetcher(`${tableEndpoint}?on_conflict=sku_id,email_hash`, {
          method: "POST",
          headers: {
            ...headers,
            Prefer: "resolution=merge-duplicates,return=representation",
          },
          body: JSON.stringify({
            sku_id: signal.skuId,
            email_hash: signal.emailHash,
            email: signal.email,
            price_band: signal.priceBand,
            role: signal.role,
            reason: signal.reason,
            source: signal.source,
            consent: true,
            created_at: signal.createdAt,
          }),
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        })
      } catch {
        throw new WaitlistStorageError("storage_unavailable", "Supabase write timed out or failed")
      }
      if (!upsertRes.ok) {
        throw new WaitlistStorageError("storage_unavailable", `Supabase write failed (${upsertRes.status})`)
      }
      let rows: Array<{ position?: number }>
      try {
        rows = (await upsertRes.json()) as Array<{ position?: number }>
      } catch {
        throw new WaitlistStorageError("storage_unavailable", "Supabase returned an invalid JSON response")
      }
      const rowPos = Array.isArray(rows) ? rows[0]?.position : undefined
      const position =
        typeof rowPos === "number" && Number.isFinite(rowPos)
          ? rowPos
          : Math.max(1, await this.getCount(signal.skuId))
      return { position }
    },
  }
}

let memoryStoreInstance: WaitlistStore | undefined

export function resolveWaitlistStore(
  runtime: WaitlistRuntime = readWaitlistRuntime(),
  fetcher: typeof fetch = fetch,
): WaitlistStore | null {
  if (!runtime.configured) return null
  if (runtime.adapter === "upstash-kv" && runtime.kvUrl && runtime.kvToken) {
    return createUpstashWaitlistStore(runtime.kvUrl, runtime.kvToken, fetcher)
  }
  if (runtime.adapter === "supabase" && runtime.supabaseUrl && runtime.supabaseKey) {
    return createSupabaseWaitlistStore(runtime.supabaseUrl, runtime.supabaseKey, fetcher)
  }
  if (runtime.adapter === "memory-test") {
    memoryStoreInstance ??= createMemoryWaitlistStore()
    return memoryStoreInstance
  }
  return null
}

export async function readWaitlistPublicState(
  runtime: WaitlistRuntime = readWaitlistRuntime(),
  store: WaitlistStore | null = resolveWaitlistStore(runtime),
): Promise<WaitlistPublicState> {
  let publicCount: number | null = null
  if (runtime.configured && store) {
    try {
      const count = await store.getCount(offer.sku_id)
      publicCount = count >= PUBLIC_COUNT_THRESHOLD ? count : null
    } catch {
      publicCount = null
    }
  }
  return {
    ok: true,
    configured: runtime.configured,
    adapter: runtime.adapter,
    skuId: offer.sku_id,
    publicCount,
    priceState: offer.price.state,
    merchantState: offer.merchant.state,
  }
}

export async function submitWaitlistSignal(
  rawBody: unknown,
  options: { runtime?: WaitlistRuntime; store?: WaitlistStore | null } = {},
): Promise<WaitlistReceipt> {
  const input = validateWaitlistPayload(rawBody)
  const runtime = options.runtime ?? readWaitlistRuntime()
  const store = options.store !== undefined ? options.store : resolveWaitlistStore(runtime)

  if (!runtime.configured || !store) {
    throw new WaitlistStorageError(
      "storage_unconfigured",
      runtime.reason ?? "Waitlist persistence is not configured on this deployment.",
    )
  }

  const createdAt = new Date().toISOString()
  const emailHash = hashEmail(input.email)
  const { position } = await store.saveSignal({
    skuId: offer.sku_id,
    emailHash,
    email: input.email,
    priceBand: input.priceBand,
    role: input.role,
    reason: input.reason,
    source: input.source ?? "/kit",
    createdAt,
    consent: true,
  })

  return {
    ok: true,
    saved: true,
    adapter: store.adapter,
    skuId: offer.sku_id,
    position,
    recordedAt: createdAt,
  }
}
