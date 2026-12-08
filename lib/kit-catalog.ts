import { existsSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import offer from "@/offer.facts.json"

export interface KitSpecimenItem {
  path: string
  group: string
  format: string
  purpose: string
  bytes: number | null
}

export interface FreeProofArtifact {
  title: string
  path: string
  href: string
  format: string
  purpose: string
  bytes: number | null
}

const SPECIMEN_META: Record<string, { group: string; format: string; purpose: string }> = {
  "commercial/LICENSE-DRAFT.md": {
    group: "00 · Terms",
    format: "Markdown",
    purpose: "Draft commercial terms (owner legal review pending before checkout opens)",
  },
  "commercial/kit/README.md": {
    group: "00 · Index",
    format: "Markdown",
    purpose: "60-minute first-win quickstart from clone to rehearsal receipt",
  },
  "commercial/kit/01-launch-playbook.md": {
    group: "01 · Playbook",
    format: "Markdown",
    purpose: "Day 1 to Day 7 launch sequence with concrete exit evidence per day",
  },
  "commercial/kit/01-launch-playbook.pdf": {
    group: "01 · Playbook",
    format: "PDF (6 pages, A4)",
    purpose: "Print-grade typeset edition of the 7-Day Launch Playbook",
  },
  "commercial/kit/02-manifest-pack/offer.facts.template.json": {
    group: "02 · Manifest pack",
    format: "JSON template",
    purpose: "Single canonical source of SKU, promise, price state, and refund facts",
  },
  "commercial/kit/02-manifest-pack/product.manifest.template.yaml": {
    group: "02 · Manifest pack",
    format: "YAML template",
    purpose: "Operating registry manifest checked against offer.facts.json",
  },
  "commercial/kit/02-manifest-pack/marketplace.listing.template.yaml": {
    group: "02 · Manifest pack",
    format: "YAML template",
    purpose: "Channel listing source ensuring titles and promises never drift",
  },
  "commercial/kit/03-merchant-integration-guide.md": {
    group: "03 · Merchant guide",
    format: "Markdown",
    purpose: "Normalized event schema, HMAC verification contract, and loopback rehearsal steps",
  },
  "commercial/kit/04-fulfillment-runbook.md": {
    group: "04 · Fulfillment",
    format: "Markdown",
    purpose: "Daily order checks, monthly reconciliation, buyer data export, and incident response",
  },
  "commercial/kit/05-policy-templates/refund-policy.template.md": {
    group: "05 · Policies",
    format: "Markdown",
    purpose: "Single-window refund policy template synced to offer.facts.json",
  },
  "commercial/kit/05-policy-templates/support-policy.template.md": {
    group: "05 · Policies",
    format: "Markdown",
    purpose: "Explicit support scope, reply time, and out-of-scope boundaries",
  },
  "commercial/kit/06-funnel-telemetry.schema.json": {
    group: "06 · Telemetry",
    format: "JSON Schema",
    purpose: "Schema separating visit, delivery_opened activation, paid_order, refund, and test events",
  },
  "commercial/kit/07-notion-import-desk/README-NOTION-IMPORT.md": {
    group: "07 · Notion desk",
    format: "Markdown",
    purpose: "3-step Notion Import -> Markdown & CSV instructions (no third-party link dependency)",
  },
  "commercial/kit/07-notion-import-desk/01-Launch-Checklist.md": {
    group: "07 · Notion desk",
    format: "Notion Markdown",
    purpose: "7-day task checklist converting directly to Notion to-do blocks",
  },
  "commercial/kit/07-notion-import-desk/02-SKU-Release-Ledger.csv": {
    group: "07 · Notion desk",
    format: "Notion CSV database",
    purpose: "SKU ledger tracking license, price state, refund window, and owner gates",
  },
  "commercial/kit/07-notion-import-desk/03-Order-Reconciliation-Log.csv": {
    group: "07 · Notion desk",
    format: "Notion CSV database",
    purpose: "Monthly gross/refund/net reconciliation sheet",
  },
  "commercial/kit/kit.manifest.json": {
    group: "00 · Index",
    format: "JSON manifest",
    purpose: "Allowlist verified by pnpm package:kit so zero unlisted files ship",
  },
}

function fileSizeOrNull(relativePath: string): number | null {
  try {
    const full = join(/*turbopackIgnore: true*/ process.cwd(), relativePath)
    if (!existsSync(full)) return null
    return statSync(full).size
  } catch {
    return null
  }
}

export function getKitSpecimens(): KitSpecimenItem[] {
  const manifestPath = join(/*turbopackIgnore: true*/ process.cwd(), offer.kit.contents_manifest)
  let files: string[] = Object.keys(SPECIMEN_META)

  if (existsSync(manifestPath)) {
    try {
      const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as { files?: unknown }
      if (Array.isArray(parsed.files)) {
        files = parsed.files.filter((item): item is string => typeof item === "string")
      }
    } catch {
      // Keep fallback list when manifest cannot be read.
    }
  }

  return files.map((filePath) => {
    const meta = SPECIMEN_META[filePath] ?? {
      group: "Kit artifact",
      format: "File",
      purpose: "Packaged inside Commercial Kit ZIP",
    }
    return {
      path: filePath,
      group: meta.group,
      format: meta.format,
      purpose: meta.purpose,
      bytes: fileSizeOrNull(filePath),
    }
  })
}

export function getFreeProofArtifacts(): FreeProofArtifact[] {
  const items: Omit<FreeProofArtifact, "bytes">[] = [
    {
      title: "Delivery Proof field edition (PDF)",
      path: "public/delivery-proof/delivery-proof.pdf",
      href: "/delivery-proof/delivery-proof.pdf",
      format: "PDF (4 pages, A5)",
      purpose: "Offline printable guide for verifying received release ZIPs against their receipt SHA-256.",
    },
    {
      title: "Browser SHA-256 comparison workbench",
      path: "public/delivery-proof/index.html",
      href: "/delivery-proof/index.html",
      format: "Static HTML + WebCrypto",
      purpose: "Compare any delivered ZIP or extracted file against receipt.json locally in the browser.",
    },
    {
      title: "Agent verification skill bundle",
      path: "public/delivery-proof/verification-skill.zip",
      href: "/delivery-proof/verification-skill.zip",
      format: "Deterministic ZIP",
      purpose: "Drop into .agents/skills/ or .claude/skills/ to let any coding agent run verify.py offline.",
    },
    {
      title: "Figma-ready kit cover sheet (SVG)",
      path: "public/exports/figma/creator-launch-os-kit-cover.svg",
      href: "/exports/figma/creator-launch-os-kit-cover.svg",
      format: "SVG (1280 × 720)",
      purpose: "Flat-layer GenCreator cover frame ready to import into Figma for cover customization.",
    },
    {
      title: "Figma-ready commerce architecture diagram (SVG)",
      path: "public/exports/figma/creator-launch-os-architecture-sheet.svg",
      href: "/exports/figma/creator-launch-os-architecture-sheet.svg",
      format: "SVG (1200 × 800)",
      purpose: "End-to-end customer & webhook architecture vector sheet for documentation or decks.",
    },
  ]

  return items.map((item) => ({
    ...item,
    bytes: fileSizeOrNull(item.path),
  }))
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null) return "Repository file"
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}
