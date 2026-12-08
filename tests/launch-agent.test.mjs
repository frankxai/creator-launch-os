import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import {
  PRESET_MANIFEST,
  verifyDeliveryFile,
  verifyOfferFile,
  verifyTelemetryFile,
} from "../scripts/launch-agent.mjs"

test("preset manifest lists the agent execution presets and manifests", () => {
  assert.equal(PRESET_MANIFEST.schemaVersion, "1.0.0")
  assert.deepEqual(
    PRESET_MANIFEST.presets.map((p) => p.id),
    ["verify-offer", "verify-telemetry", "verify-delivery"],
  )
})

test("verify-offer passes on canonical repository offer.facts.json", () => {
  const result = verifyOfferFile("offer.facts.json")
  assert.equal(result.ok, true)
  assert.equal(result.sku_id, "sku_creator_launch_os_v1")
  assert.equal(result.price_state, "decision_required")
})

test("verify-telemetry validates events against 06-funnel-telemetry.schema.json and separates test totals", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "clo-telemetry-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const goodPath = join(dir, "events.jsonl")
  writeFileSync(
    goodPath,
    [
      JSON.stringify({
        event: "visit",
        sku: "sku_creator_launch_os_v1",
        at: "2026-12-08T03:00:00.000Z",
        test: false,
        source: "owned_storefront",
      }),
      JSON.stringify({
        event: "activation",
        sku: "sku_creator_launch_os_v1",
        at: "2026-12-08T03:05:00.000Z",
        test: true,
        amountMinor: 100,
        currency: "USD",
        source: "github",
      }),
    ].join("\n") + "\n",
  )

  const ok = verifyTelemetryFile(goodPath)
  assert.equal(ok.ok, true)
  assert.equal(ok.rowsChecked, 2)
  assert.equal(ok.summary.live.visit, 1)
  assert.equal(ok.summary.live.activation, 0)
  assert.equal(ok.summary.test.activation, 1)

  const badPath = join(dir, "bad.jsonl")
  writeFileSync(badPath, JSON.stringify({ event: "bogus", sku: "bad", at: "not-a-date", test: "no" }) + "\n")
  const bad = verifyTelemetryFile(badPath)
  assert.equal(bad.ok, false)
  assert.ok(bad.errors.length >= 3)
})

test("verify-delivery matches the bundled delivery-proof example receipt and rejects tampering", (t) => {
  const pass = verifyDeliveryFile(
    "public/delivery-proof/example/receipt.json",
    "public/delivery-proof/example/PRODUCT-CONTRACT.md",
    "docs/PRODUCT-CONTRACT.md",
  )
  assert.equal(pass.ok, true)
  assert.equal(pass.matches, true)

  const dir = mkdtempSync(join(tmpdir(), "clo-delivery-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const modified = join(dir, "PRODUCT-CONTRACT.md")
  writeFileSync(modified, readFileSync("public/delivery-proof/example/PRODUCT-CONTRACT.md", "utf8") + " ")
  const fail = verifyDeliveryFile(
    "public/delivery-proof/example/receipt.json",
    modified,
    "docs/PRODUCT-CONTRACT.md",
  )
  assert.equal(fail.ok, false)
  assert.equal(fail.matches, false)
})

test("verify-delivery CLI accepts positional archive arguments without --member", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "clo-cli-delivery-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const bytes = Buffer.from("synthetic-commercial-kit-archive-bytes")
  const sha = createHash("sha256").update(bytes).digest("hex")
  const rev = "a".repeat(40)
  const zipPath = join(dir, `creator-launch-os-commercial-kit-1.1.0-${rev.slice(0, 12)}.zip`)
  const receiptPath = join(dir, "receipt.json")
  writeFileSync(zipPath, bytes)
  writeFileSync(
    receiptPath,
    JSON.stringify({
      schema_version: "1.0.0",
      sku_id: "sku_creator_launch_os_v1",
      version: "1.1.0",
      source: { revision: rev },
      artifact: {
        filename: `creator-launch-os-commercial-kit-1.1.0-${rev.slice(0, 12)}.zip`,
        bytes: bytes.length,
        sha256: sha,
      },
      files: [],
    }),
  )
  const stdout = execFileSync("node", ["scripts/launch-agent.mjs", "verify-delivery", receiptPath, zipPath], {
    encoding: "utf8",
  })
  const parsed = JSON.parse(stdout)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.actual_sha256, sha)

  // Verify custom buyer SKU in offer.facts.json passes verify-delivery when matching kit archive pattern.
  const customReceiptPath = join(dir, "custom-receipt.json")
  writeFileSync(
    customReceiptPath,
    JSON.stringify({
      schema_version: "1.0.0",
      sku_id: "sku_custom_pack_v1",
      version: "1.1.0",
      source: { revision: rev },
      artifact: {
        filename: `creator-launch-os-commercial-kit-1.1.0-${rev.slice(0, 12)}.zip`,
        bytes: bytes.length,
        sha256: sha,
      },
      files: [],
    }),
  )
  assert.equal(verifyDeliveryFile(customReceiptPath, zipPath).ok, true)

  // Missing --member argument must fail cleanly with exit 1 instead of silently ignoring --member.
  assert.throws(() =>
    execFileSync("node", ["scripts/launch-agent.mjs", "verify-delivery", receiptPath, zipPath, "--member"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }),
  )
})
