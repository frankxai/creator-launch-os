import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { pathToFileURL } from "node:url"
import { test } from "node:test"
import ts from "typescript"

import { loadCommerce } from "./support/load-commerce.mjs"

const root = new URL("../", import.meta.url)
const read = (path) => readFileSync(new URL(path, root), "utf8")
const readBytes = (path) => readFileSync(new URL(path, root))

async function loadDemandCapture() {
  const dir = mkdtempSync(join(tmpdir(), "creator-demand-capture-"))
  process.once("exit", () => rmSync(dir, { recursive: true, force: true }))
  for (const name of ["types", "questions", "store", "handler"]) {
    const source = read(`lib/demand-capture/${name}.ts`)
    const output = ts
      .transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
      .outputText.replace(/from "\.\/(types|questions|store|handler)"/g, 'from "./$1.mjs"')
    writeFileSync(join(dir, `${name}.mjs`), output)
  }
  const store = await import(pathToFileURL(join(dir, "store.mjs")).href)
  const handler = await import(pathToFileURL(join(dir, "handler.mjs")).href)
  return { store, handler }
}

const { store, handler } = await loadDemandCapture()
const { engine, config } = await loadCommerce()
const registry = JSON.parse(read("data/products.graph.json"))
const product = registry.products.find((entry) => entry.id === "creator-launch-os")

/** Simulate Upstash/Vercel KV and Resend REST calls in-test while exercising real fetch() in store.ts. */
function withMockKv(fn) {
  const hashes = new Map()
  const strings = new Map()
  const emailCalls = []
  const audienceCalls = []
  const origFetch = globalThis.fetch
  const origEnv = { ...process.env }

  return async () => {
    hashes.clear()
    strings.clear()
    emailCalls.length = 0
    audienceCalls.length = 0
    process.env.UPSTASH_REDIS_REST_URL = "https://kv.example.invalid"
    process.env.UPSTASH_REDIS_REST_TOKEN = "token-fixture"
    process.env.RESEND_API_KEY = "re_fixture"
    process.env.RESEND_AUDIENCE_ID__CREATOR_LAUNCH_OS = "aud_creator_launch_os"

    globalThis.fetch = async (url, init) => {
      if (String(url) === "https://api.resend.com/emails") {
        emailCalls.push(JSON.parse(init.body))
        return new Response(JSON.stringify({ id: "email_1" }), { status: 200 })
      }
      if (String(url).startsWith("https://api.resend.com/audiences/")) {
        audienceCalls.push(JSON.parse(init.body))
        return new Response(JSON.stringify({ id: "contact_1" }), { status: 200 })
      }
      const cmd = JSON.parse(init.body)
      const [op, key, field, val] = cmd
      if (op === "hsetnx") {
        let h = hashes.get(key)
        if (!h) { h = new Map(); hashes.set(key, h) }
        if (h.has(field)) return new Response(JSON.stringify({ result: 0 }), { status: 200 })
        h.set(field, val)
        return new Response(JSON.stringify({ result: 1 }), { status: 200 })
      }
      if (op === "incr") {
        const next = (Number(strings.get(key)) || 0) + 1
        strings.set(key, String(next))
        return new Response(JSON.stringify({ result: next }), { status: 200 })
      }
      if (op === "get") {
        return new Response(JSON.stringify({ result: strings.get(key) ?? null }), { status: 200 })
      }
      if (op === "hset") {
        let h = hashes.get(key)
        if (!h) { h = new Map(); hashes.set(key, h) }
        h.set(field, val)
        return new Response(JSON.stringify({ result: 1 }), { status: 200 })
      }
      if (op === "hget") {
        return new Response(JSON.stringify({ result: hashes.get(key)?.get(field) ?? null }), { status: 200 })
      }
      if (op === "hgetall") {
        const h = hashes.get(key)
        const flat = []
        if (h) for (const [k, v] of h.entries()) flat.push(k, v)
        return new Response(JSON.stringify({ result: flat }), { status: 200 })
      }
      throw new Error(`Unexpected KV op: ${op}`)
    }

    try {
      await fn({ hashes, strings, emailCalls, audienceCalls })
    } finally {
      globalThis.fetch = origFetch
      for (const k of ["KV_REST_API_URL", "KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "RESEND_API_KEY", "RESEND_AUDIENCE_ID__CREATOR_LAUNCH_OS"]) {
        if (origEnv[k] === undefined) delete process.env[k]
        else process.env[k] = origEnv[k]
      }
    }
  }
}

test("waitlist fails closed (KvNotConfiguredError) when neither KV_REST_API_* nor UPSTASH_REDIS_REST_* is set", async () => {
  delete process.env.KV_REST_API_URL
  delete process.env.KV_REST_API_TOKEN
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN
  handler.resetWaitlistRateLimiter()

  const req = new Request("https://creator-launch-os-starlight-intelligence.vercel.app/api/waitlist", { method: "POST" })
  await assert.rejects(
    () => handler.handleJoin(product, { email: "buyer@example.com", consent: true }, req),
    (err) => err instanceof store.KvNotConfiguredError && err.code === "E_KV_NOT_CONFIGURED",
  )
  await assert.rejects(
    () => handler.handleState(product),
    (err) => err instanceof store.KvNotConfiguredError,
  )
  const routeSource = read("app/api/waitlist/route.ts")
  assert.match(routeSource, /KvNotConfiguredError/)
  assert.match(routeSource, /status: 503/)
  const envExample = read(".env.example")
  for (const key of ["KV_REST_API_URL=", "KV_REST_API_TOKEN=", "UPSTASH_REDIS_REST_URL=", "UPSTASH_REDIS_REST_TOKEN=", "RESEND_API_KEY=", "RESEND_AUDIENCE_ID="]) {
    assert.ok(envExample.includes(key), `.env.example must document ${key}`)
  }
})

test(
  "waitlist sends verification email on join, counts only verified signups toward foundingSeatsLeft, and syncs Resend audience on ?verify=",
  withMockKv(async ({ emailCalls, audienceCalls }) => {
    handler.resetWaitlistRateLimiter()
    const makeReq = (ip = "203.0.113.10") =>
      new Request("https://creator-launch-os-starlight-intelligence.vercel.app/api/waitlist?utm_source=test", {
        method: "POST",
        headers: { "x-forwarded-for": ip },
      })

    // Bot honeypot is rejected
    const bot = await handler.handleJoin(product, { email: "bot@example.com", consent: true, website: "https://spam.invalid" }, makeReq())
    assert.equal(bot.status, 400)

    // Step 1: atomic claim returns position 1, stepToken, sends verification email, and keeps verified count at 0 (foundingSeatsLeft: 100)
    const step1 = await handler.handleJoin(product, { email: "Creator@Example.com", consent: true, source: "/kit" }, makeReq())
    assert.equal(step1.status, 200)
    assert.equal(step1.body.position, 1)
    assert.equal(step1.body.count, 0, "unverified signup must not increment verified count")
    assert.equal(step1.body.foundingSeatsLeft, 100, "unverified signup must not consume founding places")
    assert.equal(step1.body.publicCount, null)
    assert.equal(typeof step1.body.stepToken, "string")
    assert.equal(emailCalls.length, 1, "Step 1 must send the double-opt-in verification email")
    assert.deepEqual(emailCalls[0].to, ["creator@example.com"])
    assert.equal(audienceCalls.length, 0, "unverified signup must not immediately push to Resend audience")

    // Extract the ?verify= token from the staged verification email
    const urlMatch = emailCalls[0].text.match(/https:\/\/[^\s]+/)
    assert.ok(urlMatch, "verification email must contain a verification URL")
    const verifyUrl = new URL(urlMatch[0])
    const verifyToken = verifyUrl.searchParams.get("verify")
    assert.ok(verifyToken, "verification URL must carry a verify token")

    // Attempting to overwrite Step-2 answers by email alone (missing or wrong stepToken) is rejected with 403
    const spoofed = await handler.handleJoin(
      product,
      { email: "creator@example.com", consent: true, role: "Attacker", priceBand: "free-only" },
      makeReq(),
    )
    assert.equal(spoofed.status, 403)
    const wrongToken = await handler.handleJoin(
      product,
      { email: "creator@example.com", consent: true, stepToken: "wrong-token", role: "Attacker" },
      makeReq(),
    )
    assert.equal(wrongToken.status, 403)

    // Step 2 with the valid stepToken succeeds, keeps position 1, and does not resend the verification email
    const step2 = await handler.handleJoin(
      product,
      {
        email: "creator@example.com",
        consent: true,
        stepToken: step1.body.stepToken,
        role: "Independent creator",
        priceBand: "25-99",
        urgency: "now",
        pain: "Turn my existing guides into an owned storefront.",
      },
      makeReq(),
    )
    assert.equal(step2.status, 200)
    assert.equal(step2.body.position, 1)
    assert.equal(step2.body.count, 0)
    assert.equal(emailCalls.length, 1, "Step 2 must not send a second verification email")

    // Invalid verification token is rejected with 400
    const badVerify = await handler.handleVerify(product, "creator@example.com", "wrong-verify-token")
    assert.equal(badVerify.status, 400)
    assert.equal(audienceCalls.length, 0)

    // Full double-opt-in completion: GET ?verify= marks signal verified, increments verified_count to 1, and syncs to Resend audience
    const verified = await handler.handleVerify(product, "creator@example.com", verifyToken)
    assert.equal(verified.status, 200)
    assert.equal(verified.body.verified, true)
    assert.equal(verified.body.count, 1)
    assert.equal(audienceCalls.length, 1, "verified subscriber must be synced to Resend audience")
    assert.equal(audienceCalls[0].email, "creator@example.com")

    // Repeating ?verify= is idempotent (verified_count stays 1, audience is not called twice)
    const repeatVerify = await handler.handleVerify(product, "creator@example.com", verifyToken)
    assert.equal(repeatVerify.status, 200)
    assert.equal(repeatVerify.body.count, 1)
    assert.equal(audienceCalls.length, 1)

    // handleState now reflects 1 verified subscriber (foundingSeatsLeft: 99)
    const stateAfterVerify = await handler.handleState(product)
    assert.equal(stateAfterVerify.body.count, 1)
    assert.equal(stateAfterVerify.body.foundingSeatsLeft, 99)

    const signals = await store.allSignals("creator-launch-os")
    assert.equal(signals.length, 1)
    assert.equal(signals[0].role, "Independent creator")
    assert.equal(signals[0].priceBand, "25-99")
    assert.equal(signals[0].verified, true)

    // Per-IP rate limiter (per-instance in process memory) blocks excessive POSTs from the same IP with 429
    for (let i = 0; i < 8; i++) {
      await handler.handleJoin(product, { email: `r${i}@example.com`, consent: true }, makeReq("198.51.100.77"))
    }
    const limited = await handler.handleJoin(product, { email: "overflow@example.com", consent: true }, makeReq("198.51.100.77"))
    assert.equal(limited.status, 429)
  }),
)

test("webhook timestamp is required, signed as timestamp.rawBody, and self-hosted COMMERCE_ENV=production guard holds", () => {
  const now = new Date("2026-10-24T01:00:00.000Z")
  const freshTs = String(Math.floor(now.getTime() / 1000))
  const staleTs = String(Math.floor(now.getTime() / 1000) - 301)
  const futureTs = String(Math.floor(now.getTime() / 1000) + 301)
  const secret = "fixture-webhook-secret-0123456789abcdef"
  const rawBody = JSON.stringify({ id: "evt_1" })

  assert.throws(() => engine.verifyWebhookTimestamp(null, now), { code: "E_SIGNATURE" })
  assert.throws(() => engine.verifyWebhookTimestamp("   ", now), { code: "E_SIGNATURE" })
  assert.equal(engine.verifyWebhookTimestamp(freshTs, now), freshTs)
  assert.throws(() => engine.verifyWebhookTimestamp(staleTs, now), { code: "E_SIGNATURE" })
  assert.throws(() => engine.verifyWebhookTimestamp(futureTs, now), { code: "E_SIGNATURE" })
  assert.throws(() => engine.verifyWebhookTimestamp("not-a-timestamp", now), { code: "E_SIGNATURE" })

  // HMAC covers timestamp.rawBody so a signature from one timestamp cannot be replayed with a fresh timestamp
  const sig = engine.signPayload(rawBody, secret, freshTs)
  assert.doesNotThrow(() => engine.verifySignature(rawBody, sig, secret, freshTs))
  assert.throws(() => engine.verifySignature(rawBody, sig, secret, String(Number(freshTs) + 1)), { code: "E_SIGNATURE" })

  const prodRuntime = config.readCommerceRuntime({
    COMMERCE_MODE: "test",
    COMMERCE_MERCHANT: "fixture",
    COMMERCE_WEBHOOK_SECRET: "w".repeat(40),
    COMMERCE_DELIVERY_SECRET: "d".repeat(40),
    COMMERCE_ENV: "production",
  })
  assert.deepEqual(config.kitAvailability(prodRuntime), { state: "available-soon" })
})

test("release/package-manifest.json excludes internal release-gate and price-proposal docs from the buyer package", () => {
  const manifest = JSON.parse(read("release/package-manifest.json"))
  for (const internalDoc of [
    "docs/release/COMPETITIVE-BAR-2026-10.md",
    "docs/release/FACTS.md",
    "docs/release/G5-PRICE-EVIDENCE.md",
    "docs/release/LAUNCH-DAY-RUNBOOK.md",
    "docs/release/LAUNCH-PREP-DRAFTS-2026-10.md",
    "docs/release/PRODUCT-RELEASE-GATE-RECEIPT-2026-10-23.md",
  ]) {
    assert.ok(!manifest.files.includes(internalDoc), `buyer package manifest must exclude internal doc: ${internalDoc}`)
  }
  assert.ok(manifest.files.includes("docs/release/READINESS.md"))
  assert.ok(manifest.files.includes("docs/release/RIGHTS-AND-PROVENANCE.md"))
  for (const file of manifest.files) {
    if (file.startsWith("tests/")) continue
    const text = read(file)
    assert.doesNotMatch(text, /founding price lock|\$49 USD|\$69 USD|\$149 USD/i, `shipped file ${file} must not contain unratified price proposals`)
  }
})

test("buyer-facing copy stays in GenCreator voice, labels refund terms as draft and makes no unratified price-lock promise", () => {
  const files = [
    "app/page.tsx",
    "app/start/page.tsx",
    "app/products/page.tsx",
    "app/products/[slug]/page.tsx",
    "app/studio/page.tsx",
    "app/kit/page.tsx",
    "lib/products.ts",
  ]
  const combined = files.map(read).join("\n")
  assert.doesNotMatch(
    combined,
    /\b(revolutionary|game-changing|unprecedented|supercharge|skyrocket|10x|guaranteed|magic)\b/i,
    "buyer-facing copy must avoid hype words",
  )
  const kitPage = read("app/kit/page.tsx")
  assert.match(kitPage, /Sell digital products from your own domain—and prove payment, delivery and refunds work before you go live\./)
  assert.match(kitPage, /32 commerce contract tests/)
  assert.match(kitPage, /computed at build time/)
  assert.match(kitPage, /Draft policy \(\{offer\.refund\.state\}, pending owner ratification\)/)
  assert.doesNotMatch(kitPage, /keep launch pricing for life|lock founding terms/i)
  assert.doesNotMatch(read("data/products.graph.json"), /Price lock for life/i)
})

test("every tracked image carries a valid .vis.provenance.json sidecar and no Higgsfield provenance", () => {
  const images = ["app/icon.svg"]
  for (const img of images) {
    const sidecarPath = `${img}.vis.provenance.json`
    assert.ok(existsSync(new URL(sidecarPath, root)), `missing provenance sidecar: ${sidecarPath}`)
    const sidecar = JSON.parse(read(sidecarPath))
    const actualSha = createHash("sha256").update(readBytes(img)).digest("hex")
    assert.equal(sidecar.sha256, actualSha, `provenance sha256 mismatch for ${img}`)
    assert.doesNotMatch(JSON.stringify(sidecar), /higgsfield/i)
  }
})

test("G5 price evidence pack defines launch, standard and team proposals against verified HTTP-200 competitors", (t) => {
  if (!existsSync(new URL("docs/release/G5-PRICE-EVIDENCE.md", root))) {
    t.skip("Internal release-gate docs are excluded from the buyer package")
    return
  }
  const g5 = read("docs/release/G5-PRICE-EVIDENCE.md")
  const bar = read("docs/release/COMPETITIVE-BAR-2026-10.md")
  for (const url of [
    "https://www.framer.com/marketplace/templates/supplier/",
    "https://builtbyjoshstudio.com/products/creator-os-full-stack.html",
    "https://www.thatvibecoder.io/products",
    "https://www.framer.com/marketplace/templates/mention/",
    "https://www.menphine.com/notion-templates/notion-creator-os",
  ]) {
    assert.ok(g5.includes(url), `G5 evidence must include verified competitor URL: ${url}`)
    assert.ok(bar.includes(url), `COMPETITIVE-BAR must include verified competitor URL: ${url}`)
  }
  assert.doesNotMatch(bar, /wiring fragile webhooks by hand/i)
  assert.doesNotMatch(g5, /founding price lock/i)
  assert.match(g5, /\*\*\$49 USD\*\* one-time/)
  assert.match(g5, /\*\*\$69 USD\*\* one-time/)
  assert.match(g5, /\*\*\$149 USD\*\* one-time/)
  assert.match(g5, /What would you expect something like this to cost\?/)
  assert.match(g5, /Decision: Do Not Bundle/)
  const facts = JSON.parse(read("offer.facts.json"))
  assert.equal(facts.price.state, "decision_required")
  assert.equal(facts.price.amount, null)
})

test("launch copy final pass opens with a buyer job, uses zero superlatives and maps claims to G0 file:line citations", (t) => {
  if (!existsSync(new URL("docs/release/LAUNCH-PREP-DRAFTS-2026-10.md", root))) {
    t.skip("Internal release-gate docs are excluded from the buyer package")
    return
  }
  const drafts = read("docs/release/LAUNCH-PREP-DRAFTS-2026-10.md")
  assert.doesNotMatch(
    drafts,
    /\b(best|ultimate|fastest|easiest|first-ever|unbeatable|premier|greatest|flawless|seamless|revolutionary|game-changing|supercharge|skyrocket)\b/i,
    "launch copy must contain no superlatives or hype words",
  )
  const buyerJobOpeners = drafts.match(/^When you (?:need|want|wire|package|prepare|are turning) /gm) ?? []
  assert.equal(buyerJobOpeners.length, 7, "landing copy, 5 posts and 1 email must each open with a concrete buyer job")
  for (const citation of [
    "package.json:27",
    "LICENSE:1",
    "template.manifest.json:39",
    "components/portfolio-workspace.tsx:45",
    "scripts/export-template-project.mjs:179",
    "app/start/page.tsx:75",
    "lib/commerce/engine.ts:223-255",
    "lib/commerce/engine.ts:270",
    "app/api/commerce/webhook/route.ts:10,45",
    "lib/commerce/engine.ts:349",
    "app/kit/page.tsx:208-210",
    "app/kit/page.tsx:240",
    "app/kit/page.tsx:333",
    "app/kit/page.tsx:346-370",
    "lib/demand-capture/handler.ts:55-68",
  ]) {
    assert.ok(drafts.includes(citation), `launch copy must cite G0 evidence: ${citation}`)
  }
})

test("kit page embeds the 4-step FirstSaleRehearsal and the honest What you still do yourself boundary", () => {
  const kitPage = read("app/kit/page.tsx")
  const rehearsal = read("components/first-sale-rehearsal.tsx")
  assert.match(kitPage, /<FirstSaleRehearsal steps=\{rehearsalSteps\} \/>/)
  assert.match(kitPage, /What you still do yourself/)
  assert.doesNotMatch(kitPage, /"200 granted"|"200 delivery"|"410 /)
  assert.match(rehearsal, /Walk one test order from webhook to delivery email and refund revocation\./)
  assert.match(rehearsal, /computed at build time against fixture events/)
  assert.doesNotMatch(rehearsal, /\$\s?\d/, "rehearsal component must not render a hand-typed dollar price")
})

test("launch-day runbook and first-week metrics spec cover ordered steps, rollback and repo-native funnel metrics", (t) => {
  if (!existsSync(new URL("docs/release/LAUNCH-DAY-RUNBOOK.md", root))) {
    t.skip("Internal release-gate docs are excluded from the buyer package")
    return
  }
  const runbook = read("docs/release/LAUNCH-DAY-RUNBOOK.md")
  for (const requiredSection of [
    "## 1. Pre-Launch Plan Object",
    "## 2. `offer.facts.json` & Manifest Ratification",
    "## 3. PR Merge Order (`#16` → `#17` → `main`",
    "## 4. Production Deploy & Environment Wiring",
    "## 5. Production Smoke Checks",
    "## 6. Waitlist Announcement Email",
    "## 7. Five-Post Launch Sequence Timing",
    "## 8. Rollback Procedure",
    "## 9. First-Week Metrics Spec (Zero New Tracking Vendors — Repo Primitives Only)",
    "waitlist:creator-launch-os:verified_count",
    "priceBandDistribution",
    "06-funnel-telemetry-schema.json",
  ]) {
    assert.ok(runbook.includes(requiredSection), `LAUNCH-DAY-RUNBOOK.md must include: ${requiredSection}`)
  }
})

test("CMO facts sheet (docs/release/FACTS.md) stays in sync with live counts and starlight-estate#70 demand-capture SHA-256 parity", (t) => {
  if (!existsSync(new URL("docs/release/FACTS.md", root))) {
    t.skip("Internal release-gate docs are excluded from the buyer package")
    return
  }
  const cmo = read("docs/release/FACTS.md")
  const relManifest = JSON.parse(read("release/package-manifest.json"))
  assert.ok(cmo.includes(`\`${relManifest.files.length}\` files`))
  assert.ok(cmo.includes("`131 pass, 0 fail`"))
  assert.ok(cmo.includes("`32 pass, 0 fail`"))
  assert.ok(cmo.includes("`11 pass, 0 fail`"))
  const prLinks = [...cmo.matchAll(/https:\/\/github\.com\/[^\s)\]`]+/g)].map((m) =>
    m[0].replace(/[.,;:]+$/, ""),
  )
  const linksPr70 = prLinks.some((href) => {
    let u
    try {
      u = new URL(href)
    } catch {
      return false
    }
    return u.hostname === "github.com" && u.pathname === "/frankxai/starlight-estate/pull/70"
  })
  assert.ok(linksPr70, "FACTS.md must link the starlight-estate#70 release-gate PR")
  for (const name of ["types.ts", "questions.ts", "store.ts", "handler.ts", "WaitlistForm.tsx"]) {
    const sha = createHash("sha256").update(readBytes(`lib/demand-capture/${name}`)).digest("hex")
    assert.ok(cmo.includes(sha), `FACTS.md must record current SHA-256 for lib/demand-capture/${name}: ${sha}`)
  }
})
