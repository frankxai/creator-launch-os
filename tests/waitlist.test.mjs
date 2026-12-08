import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import ts from "typescript"

function loadTsModule(relativePath, mocks = {}) {
  const source = readFileSync(new URL(`../${relativePath}`, import.meta.url), "utf8")
  let rewritten = source
    .replace(/import offer from ["']@\/offer\.facts\.json["']/g, () => {
      const offerJson = readFileSync(new URL("../offer.facts.json", import.meta.url), "utf8")
      return `const offer = ${offerJson}`
    })
    .replace(/from ["']\.\/types["']/g, () => {
      const typesUrl = mocks.typesDataUrl
      return `from "${typesUrl}"`
    })

  const compiled = ts.transpileModule(rewritten, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText

  return import(`data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`)
}

const typesMod = await loadTsModule("lib/waitlist/types.ts")
const typesSource = readFileSync(new URL("../lib/waitlist/types.ts", import.meta.url), "utf8")
const typesCompiled = ts.transpileModule(typesSource, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText
const typesDataUrl = `data:text/javascript;base64,${Buffer.from(typesCompiled).toString("base64")}`

const storeMod = await loadTsModule("lib/waitlist/store.ts", { typesDataUrl })

test("waitlist runtime fails closed when no storage environment is configured", async () => {
  const runtime = storeMod.readWaitlistRuntime({})
  assert.equal(runtime.configured, false)
  assert.equal(runtime.adapter, "unconfigured")

  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "builder@example.invalid",
          priceBand: "25-99",
          role: "indie-ai-builder",
          reason: "Shipping an agent skill pack",
          consent: true,
        },
        { runtime },
      ),
    (err) => err.code === "storage_unconfigured",
  )
})

test("WAITLIST_MODE=test is refused in VERCEL_ENV=production", () => {
  const runtime = storeMod.readWaitlistRuntime({
    WAITLIST_MODE: "test",
    VERCEL_ENV: "production",
  })
  assert.equal(runtime.configured, false)
  assert.equal(runtime.adapter, "unconfigured")
  assert.match(runtime.reason, /refused on a production deployment/)
})

test("waitlist validation requires all 4 fields plus explicit consent", () => {
  assert.throws(
    () =>
      storeMod.validateWaitlistPayload({
        email: "bad-email",
        priceBand: "25-99",
        role: "indie-ai-builder",
        reason: "Shipping a CLI",
        consent: true,
      }),
    /valid email/i,
  )
  assert.throws(
    () =>
      storeMod.validateWaitlistPayload({
        email: "ok@example.invalid",
        priceBand: "invented-tier",
        role: "indie-ai-builder",
        reason: "Shipping a CLI",
        consent: true,
      }),
    /price band/i,
  )
  assert.throws(
    () =>
      storeMod.validateWaitlistPayload({
        email: "ok@example.invalid",
        priceBand: "25-99",
        role: "unknown-role",
        reason: "Shipping a CLI",
        consent: true,
      }),
    /role/i,
  )
  assert.throws(
    () =>
      storeMod.validateWaitlistPayload({
        email: "ok@example.invalid",
        priceBand: "25-99",
        role: "indie-ai-builder",
        reason: "no",
        consent: true,
      }),
    /what product/i,
  )
  assert.throws(
    () =>
      storeMod.validateWaitlistPayload({
        email: "ok@example.invalid",
        priceBand: "25-99",
        role: "indie-ai-builder",
        reason: "Shipping a Prompt Pack",
        consent: false,
      }),
    /consent/i,
  )
})

test("waitlist receipt and public state never leak raw emails and withhold counts under 10", async () => {
  const store = storeMod.createMemoryWaitlistStore()
  const runtime = {
    configured: true,
    adapter: "memory-test",
    kvUrl: null,
    kvToken: null,
    supabaseUrl: null,
    supabaseKey: null,
    reason: null,
  }

  const secretEmail = "founder.private.probe@example.invalid"
  const receipt = await storeMod.submitWaitlistSignal(
    {
      email: secretEmail,
      priceBand: "25-99",
      role: "indie-ai-builder",
      reason: "Selling a CLI and PDF bundle",
      consent: true,
      source: "/kit",
    },
    { runtime, store },
  )

  assert.equal(receipt.ok, true)
  assert.equal(receipt.saved, true)
  assert.equal(receipt.position, 1)
  assert.doesNotMatch(JSON.stringify(receipt), /founder\.private\.probe/)

  // Re-submit with uppercase variant deduplicates to the same position.
  const duplicate = await storeMod.submitWaitlistSignal(
    {
      email: "FOUNDER.PRIVATE.PROBE@example.invalid",
      priceBand: "100-299",
      role: "developer-engineer",
      reason: "Updated reason",
      consent: true,
    },
    { runtime, store },
  )
  assert.equal(duplicate.position, 1)
  assert.equal(await store.getCount(receipt.skuId), 1)

  const stateBelow10 = await storeMod.readWaitlistPublicState(runtime, store)
  assert.equal(stateBelow10.publicCount, null)
  assert.doesNotMatch(JSON.stringify(stateBelow10), /founder\.private\.probe/)
})

test("Upstash KV adapter persists hashed signals over REST and fails closed on upstream error", async () => {
  const calls = []
  const fakeKv = new Map()
  let counter = 0

  const mockFetch = async (_url, init) => {
    const cmd = JSON.parse(init.body)
    calls.push(cmd)
    const [op, key, field, val] = cmd
    if (op === "hget") return new Response(JSON.stringify({ result: fakeKv.get(`${key}:${field}`) ?? null }))
    if (op === "incr") {
      counter += 1
      fakeKv.set(key, counter)
      return new Response(JSON.stringify({ result: counter }))
    }
    if (op === "hset") {
      fakeKv.set(`${key}:${field}`, val)
      return new Response(JSON.stringify({ result: 1 }))
    }
    if (op === "get") {
      return new Response(JSON.stringify({ result: fakeKv.get(key) ?? null }))
    }
    return new Response(JSON.stringify({ result: null }))
  }

  const kvStore = storeMod.createUpstashWaitlistStore("https://kv.example.invalid", "secret-token-1234", mockFetch)
  const runtime = storeMod.readWaitlistRuntime({
    UPSTASH_REDIS_REST_URL: "https://kv.example.invalid",
    UPSTASH_REDIS_REST_TOKEN: "secret-token-1234",
  })
  assert.equal(runtime.adapter, "upstash-kv")

  const receipt = await storeMod.submitWaitlistSignal(
    {
      email: "buyer.kv@example.invalid",
      priceBand: "25-99",
      role: "creator-author",
      reason: "Launching a Notion + PDF bundle",
      consent: true,
    },
    { runtime, store: kvStore },
  )
  assert.equal(receipt.adapter, "upstash-kv")
  assert.equal(receipt.position, 1)
  assert.ok(calls.some((c) => c[0] === "hset" && c[1].endsWith(":signals")))

  const failingStore = storeMod.createUpstashWaitlistStore("https://kv.example.invalid", "secret-token-1234", async () =>
    new Response("boom", { status: 500 }),
  )
  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "buyer.kv@example.invalid",
          priceBand: "25-99",
          role: "creator-author",
          reason: "Launching a Notion + PDF bundle",
          consent: true,
        },
        { runtime, store: failingStore },
      ),
    (err) => err.code === "storage_unavailable",
  )
})

test("Supabase adapter maps REST upsert and count headers", async () => {
  const runtime = storeMod.readWaitlistRuntime({
    SUPABASE_URL: "https://db.example.invalid",
    SUPABASE_SERVICE_ROLE_KEY: "service-role-secret-1234",
  })
  assert.equal(runtime.adapter, "supabase")

  const mockFetch = async (_url, init) => {
    if (init.method === "HEAD") {
      return new Response(null, { status: 200, headers: { "content-range": "0-0/12" } })
    }
    return new Response(JSON.stringify([{ position: 12 }]), { status: 201 })
  }
  const supaStore = storeMod.createSupabaseWaitlistStore("https://db.example.invalid", "service-role-secret-1234", mockFetch)
  const receipt = await storeMod.submitWaitlistSignal(
    {
      email: "supa@example.invalid",
      priceBand: "100-299",
      role: "studio-agency",
      reason: "Self-hosted storefront for client kits",
      consent: true,
    },
    { runtime, store: supaStore },
  )
  assert.equal(receipt.adapter, "supabase")
  assert.equal(receipt.position, 12)

  // Verify upsert does not hit HEAD when PostgreSQL returns position directly.
  const noHeadSupa = storeMod.createSupabaseWaitlistStore("https://db.example.invalid", "service-role-secret-1234", async (_url, init) => {
    if (init.method === "HEAD") throw new Error("unexpected HEAD request")
    return new Response(JSON.stringify([{ position: 5 }]), { status: 201 })
  })
  const directReceipt = await storeMod.submitWaitlistSignal(
    {
      email: "direct@example.invalid",
      priceBand: "25-99",
      role: "indie-ai-builder",
      reason: "Skip redundant HEAD count",
      consent: true,
    },
    { runtime, store: noHeadSupa },
  )
  assert.equal(directReceipt.position, 5)

  const state = await storeMod.readWaitlistPublicState(runtime, supaStore)
  assert.equal(state.publicCount, 12)

  const badJsonSupa = storeMod.createSupabaseWaitlistStore("https://db.example.invalid", "service-role-secret-1234", async () =>
    new Response("<html>bad gateway</html>", { status: 201 }),
  )
  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "supa-html@example.invalid",
          priceBand: "100-299",
          role: "studio-agency",
          reason: "Non-JSON 201 proxy probe",
          consent: true,
        },
        { runtime, store: badJsonSupa },
      ),
    (err) => err.code === "storage_unavailable",
  )

  const timedOutSupa = storeMod.createSupabaseWaitlistStore("https://db.example.invalid", "service-role-secret-1234", async () => {
    throw new DOMException("Timed out", "TimeoutError")
  })
  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "supa@example.invalid",
          priceBand: "100-299",
          role: "studio-agency",
          reason: "Timeout probe",
          consent: true,
        },
        { runtime, store: timedOutSupa },
      ),
    (err) => err.code === "storage_unavailable",
  )

  const badJsonKv = storeMod.createUpstashWaitlistStore("https://kv.example.invalid", "secret-token-1234", async () =>
    new Response("<html>502 Bad Gateway</html>", { status: 200 }),
  )
  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "kv-html@example.invalid",
          priceBand: "25-99",
          role: "creator-author",
          reason: "Non-JSON proxy probe",
          consent: true,
        },
        { runtime: { ...runtime, adapter: "upstash-kv" }, store: badJsonKv },
      ),
    (err) => err.code === "storage_unavailable",
  )

  const timedOutKv = storeMod.createUpstashWaitlistStore("https://kv.example.invalid", "secret-token-1234", async () => {
    throw new TypeError("fetch failed")
  })
  await assert.rejects(
    () =>
      storeMod.submitWaitlistSignal(
        {
          email: "kv@example.invalid",
          priceBand: "25-99",
          role: "creator-author",
          reason: "Network failure probe",
          consent: true,
        },
        { runtime: { ...runtime, adapter: "upstash-kv" }, store: timedOutKv },
      ),
    (err) => err.code === "storage_unavailable",
  )
})

test("route handler never logs raw email addresses", () => {
  const routeSource = readFileSync(new URL("../app/api/waitlist/route.ts", import.meta.url), "utf8")
  assert.match(routeSource, /emailHashPrefix/)
  assert.doesNotMatch(routeSource, /console\.(?:log|error)\([^)]*\bbody\.email\b/)
  assert.ok(typesMod.PRICE_BANDS.length >= 4)
})
