#!/usr/bin/env node
import { createHash } from "node:crypto"
import { readFileSync, statSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { checkOfferFacts } from "./check-offer-facts.mjs"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")

const TELEMETRY_EVENTS = new Set(["visit", "activation", "paid_order", "refund", "repeat_buyer"])
const TELEMETRY_SOURCES = new Set(["owned_storefront", "github", "vercel_templates", "marketplace", "direct", "unknown"])
const TELEMETRY_KEYS = new Set(["event", "sku", "at", "test", "orderId", "amountMinor", "currency", "source"])

export const PRESET_MANIFEST = {
  schemaVersion: "1.0.0",
  product: "Creator Launch OS",
  manifestPath: "public/agent-manifest.json",
  presets: [
    {
      id: "verify-offer",
      command: "node scripts/launch-agent.mjs verify-offer offer.facts.json",
      inputType: "offer.facts.json",
      description: "Validates SKU/price/refund facts and checks manifest parity across product, listing, template, and package files.",
    },
    {
      id: "verify-telemetry",
      command: "node scripts/launch-agent.mjs verify-telemetry <events.jsonl>",
      inputType: "JSONL matching commercial/kit/06-funnel-telemetry.schema.json",
      description: "Validates funnel event lines and separates live and test counts.",
    },
    {
      id: "verify-delivery",
      command: "node scripts/launch-agent.mjs verify-delivery <receipt.json> <artifact> [--member <path>]",
      inputType: "release receipt JSON + archive or extracted file",
      description: "Verifies archive or member byte length and SHA-256 against a Creator Launch OS packager receipt.",
    },
  ],
}

export function verifyOfferFile(offerPath) {
  const fullPath = resolve(offerPath)
  const facts = JSON.parse(readFileSync(fullPath, "utf8"))
  const errors = []

  if (!facts || typeof facts !== "object") errors.push("Root must be an object")
  if (typeof facts.sku_id !== "string" || !/^sku_[a-z0-9_]+$/.test(facts.sku_id)) {
    errors.push("sku_id must match ^sku_[a-z0-9_]+$")
  }
  if (typeof facts.title !== "string" || !facts.title.trim()) errors.push("title is required")
  if (typeof facts.promise !== "string" || !facts.promise.trim()) errors.push("promise is required")
  if (!facts.price || !["decision_required", "locked"].includes(facts.price.state)) {
    errors.push("price.state must be decision_required or locked")
  }
  if (facts.price?.state !== "locked" && facts.price?.amount !== null) {
    errors.push("price.amount must be null unless price.state is locked")
  }
  if (facts.price?.state === "locked" && (typeof facts.price?.amount !== "number" || facts.price.amount <= 0)) {
    errors.push("locked price.amount must be a positive number")
  }
  if (!facts.refund || !Number.isInteger(facts.refund.window_days) || facts.refund.window_days < 1) {
    errors.push("refund.window_days must be a positive integer")
  }

  const targetDir = dirname(fullPath)
  let drift = []
  try {
    drift = checkOfferFacts(targetDir)
  } catch (err) {
    drift = [err instanceof Error ? err.message : String(err)]
  }

  const allErrors = [...errors, ...drift]
  return {
    ok: allErrors.length === 0,
    preset: "verify-offer",
    file: fullPath,
    sku_id: facts.sku_id ?? null,
    price_state: facts.price?.state ?? null,
    refund_window_days: facts.refund?.window_days ?? null,
    errors: allErrors,
  }
}

export function verifyTelemetryFile(telemetryPath) {
  const fullPath = resolve(telemetryPath)
  const raw = readFileSync(fullPath, "utf8")
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  const errors = []
  const summary = {
    live: { visit: 0, activation: 0, paid_order: 0, refund: 0, repeat_buyer: 0 },
    test: { visit: 0, activation: 0, paid_order: 0, refund: 0, repeat_buyer: 0 },
  }

  lines.forEach((line, index) => {
    const rowNum = index + 1
    let row
    try {
      row = JSON.parse(line)
    } catch {
      errors.push(`Line ${rowNum}: invalid JSON`)
      return
    }
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      errors.push(`Line ${rowNum}: expected JSON object`)
      return
    }
    for (const key of Object.keys(row)) {
      if (!TELEMETRY_KEYS.has(key)) errors.push(`Line ${rowNum}: unexpected property ${key}`)
    }
    if (!TELEMETRY_EVENTS.has(row.event)) errors.push(`Line ${rowNum}: invalid event ${String(row.event)}`)
    if (typeof row.sku !== "string" || !/^sku_[a-z0-9_]+$/.test(row.sku)) {
      errors.push(`Line ${rowNum}: invalid sku`)
    }
    if (typeof row.at !== "string" || Number.isNaN(Date.parse(row.at))) {
      errors.push(`Line ${rowNum}: invalid ISO timestamp at`)
    }
    if (typeof row.test !== "boolean") errors.push(`Line ${rowNum}: test must be boolean`)
    if (row.amountMinor !== undefined && (!Number.isInteger(row.amountMinor) || row.amountMinor < 0)) {
      errors.push(`Line ${rowNum}: amountMinor must be an integer >= 0`)
    }
    if (row.currency !== undefined && (typeof row.currency !== "string" || !/^[A-Z]{3}$/.test(row.currency))) {
      errors.push(`Line ${rowNum}: currency must be a 3-letter ISO code`)
    }
    if (row.source !== undefined && !TELEMETRY_SOURCES.has(row.source)) {
      errors.push(`Line ${rowNum}: invalid source`)
    }
    if (TELEMETRY_EVENTS.has(row.event) && typeof row.test === "boolean") {
      summary[row.test ? "test" : "live"][row.event] += 1
    }
  })

  return {
    ok: errors.length === 0 && lines.length > 0,
    preset: "verify-telemetry",
    file: fullPath,
    rowsChecked: lines.length,
    summary,
    errors: lines.length === 0 ? ["Telemetry file contains no events"] : errors,
  }
}

export function verifyDeliveryFile(receiptPath, artifactPath, member = null) {
  const rPath = resolve(receiptPath)
  const aPath = resolve(artifactPath)
  if (statSync(rPath).size > 2 * 1024 * 1024) throw new Error("Receipt exceeds 2 MiB")
  const data = JSON.parse(readFileSync(rPath, "utf8"))
  const revision = data?.source?.revision
  const core =
    data?.name === "creator-launch-os" &&
    data?.source?.repository === "https://github.com/frankxai/creator-launch-os"
  const kit =
    typeof data?.sku_id === "string" &&
    /^sku_[a-z0-9_]+$/.test(data.sku_id) &&
    typeof data?.version === "string" &&
    /^\d+\.\d+\.\d+$/.test(data.version) &&
    typeof revision === "string" &&
    data?.artifact?.filename === `creator-launch-os-commercial-kit-${data.version}-${revision.slice(0, 12)}.zip`

  if (
    data?.schema_version !== "1.0.0" ||
    !(core || kit) ||
    typeof revision !== "string" ||
    !/^[0-9a-f]{40}$/.test(revision) ||
    !Array.isArray(data?.files)
  ) {
    throw new Error("Choose a Creator Launch OS package receipt")
  }

  const candidates = member ? data.files.filter((row) => row?.path === member) : [data.artifact]
  if (candidates.length !== 1 || !candidates[0]) {
    throw new Error("Expected exactly one receipt entry")
  }
  const entry = candidates[0]
  if (!Number.isInteger(entry.bytes) || typeof entry.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(entry.sha256)) {
    throw new Error("Invalid size or fingerprint in receipt")
  }

  const bytes = readFileSync(aPath)
  const actualSha = createHash("sha256").update(bytes).digest("hex")
  const matches = bytes.length === entry.bytes && actualSha === entry.sha256
  return {
    ok: matches,
    preset: "verify-delivery",
    revision,
    member,
    expected_sha256: entry.sha256,
    actual_sha256: actualSha,
    expected_bytes: entry.bytes,
    actual_bytes: bytes.length,
    matches,
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...rest] = process.argv.slice(2)
  try {
    if (command === "preset-manifest") {
      console.log(JSON.stringify(PRESET_MANIFEST, null, 2))
      process.exit(0)
    }
    if (command === "verify-offer") {
      const target = rest[0] || resolve(ROOT, "offer.facts.json")
      const out = verifyOfferFile(target)
      console.log(JSON.stringify(out, null, 2))
      process.exit(out.ok ? 0 : 1)
    }
    if (command === "verify-telemetry") {
      if (!rest[0]) throw new Error("Usage: node scripts/launch-agent.mjs verify-telemetry <events.jsonl>")
      const out = verifyTelemetryFile(rest[0])
      console.log(JSON.stringify(out, null, 2))
      process.exit(out.ok ? 0 : 1)
    }
    if (command === "verify-delivery") {
      const memberIdx = rest.indexOf("--member")
      if (memberIdx !== -1 && (!rest[memberIdx + 1] || rest[memberIdx + 1].startsWith("--"))) {
        throw new Error("Usage: node scripts/launch-agent.mjs verify-delivery <receipt.json> <artifact> [--member <path>]")
      }
      const member = memberIdx !== -1 ? rest[memberIdx + 1] : null
      const positional =
        memberIdx === -1 ? rest : rest.filter((_, idx) => idx !== memberIdx && idx !== memberIdx + 1)
      if (positional.length < 2) {
        throw new Error("Usage: node scripts/launch-agent.mjs verify-delivery <receipt.json> <artifact> [--member <path>]")
      }
      const out = verifyDeliveryFile(positional[0], positional[1], member)
      console.log(JSON.stringify(out, null, 2))
      process.exit(out.ok ? 0 : 1)
    }
    console.error("Usage: node scripts/launch-agent.mjs <preset-manifest|verify-offer|verify-telemetry|verify-delivery>")
    process.exit(2)
  } catch (error) {
    console.error(JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }))
    process.exit(1)
  }
}
