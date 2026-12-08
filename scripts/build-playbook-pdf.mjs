import { mkdirSync, readFileSync } from "node:fs"
import { dirname, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { chromium } from "@playwright/test"

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const SOURCE_MD = resolve(ROOT, "commercial/kit/01-launch-playbook.md")
const OUTPUT_PDF = resolve(ROOT, "commercial/kit/01-launch-playbook.pdf")

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function formatInline(text) {
  let out = escapeHtml(text)
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>")
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  return out
}

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n")
  const blocks = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trimEnd()
    if (!line.trim()) {
      i++
      continue
    }
    if (line.startsWith("# ")) {
      blocks.push({ type: "h1", text: line.slice(2).trim() })
      i++
      continue
    }
    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.slice(3).trim() })
      i++
      continue
    }
    if (line.startsWith("> ")) {
      const quoteLines = []
      while (i < lines.length && lines[i].trimStart().startsWith("> ")) {
        quoteLines.push(lines[i].trimStart().slice(2))
        i++
      }
      blocks.push({ type: "quote", lines: quoteLines })
      continue
    }
    if (line.trim() === "---") {
      blocks.push({ type: "hr" })
      i++
      continue
    }
    if (line.trimStart().startsWith("|")) {
      const tableLines = []
      while (i < lines.length && lines[i].trimStart().startsWith("|")) {
        tableLines.push(lines[i].trim())
        i++
      }
      blocks.push({ type: "table", lines: tableLines })
      continue
    }
    if (/^\d+\.\s+/.test(line)) {
      const startNum = Number.parseInt(line.match(/^(\d+)\./)[1], 10)
      const items = []
      while (i < lines.length && (/^\d+\.\s+/.test(lines[i]) || /^\s{2,}/.test(lines[i]))) {
        const cur = lines[i]
        if (/^\d+\.\s+/.test(cur)) {
          items.push({ text: cur.replace(/^\d+\.\s+/, ""), sub: [] })
        } else if (items.length && cur.trim()) {
          items[items.length - 1].sub.push(cur.trim())
        }
        i++
      }
      blocks.push({ type: "ol", start: startNum, items })
      continue
    }
    if (line.startsWith("- ")) {
      const items = []
      while (i < lines.length && lines[i].startsWith("- ")) {
        items.push(lines[i].slice(2).trim())
        i++
      }
      blocks.push({ type: "ul", items })
      continue
    }
    const para = []
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("#") &&
      !lines[i].startsWith("> ") &&
      !lines[i].startsWith("- ") &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !lines[i].trimStart().startsWith("|") &&
      lines[i].trim() !== "---"
    ) {
      para.push(lines[i].trim())
      i++
    }
    blocks.push({ type: "p", text: para.join(" ") })
  }

  // Group into cover + Day sections cleanly so Days never split awkwardly mid-heading.
  const bodyHtml = []
  let inDay = false

  for (const block of blocks) {
    if (block.type === "h1") continue
    if (block.type === "quote") continue
    if (block.type === "hr") continue

    if (block.type === "h2") {
      if (inDay) bodyHtml.push("</section>")
      inDay = true
      const parts = block.text.split("—")
      const kicker = parts.length > 1 ? parts[0].trim() : "Operational boundary"
      const heading = parts.length > 1 ? parts.slice(1).join("—").trim() : block.text
      bodyHtml.push(`<section class="day-section"><div class="day-head"><p class="day-kicker">${escapeHtml(kicker)}</p><h2>${escapeHtml(heading)}</h2></div>`)
      continue
    }

    if (block.type === "p") {
      const isEvidence = block.text.startsWith("**Day ") || block.text.startsWith("If checkout")
      if (block.text.startsWith("**Day ")) {
        bodyHtml.push(`<aside class="evidence-box">${formatInline(block.text)}</aside>`)
      } else if (isEvidence) {
        bodyHtml.push(`<aside class="stop-box">${formatInline(block.text)}</aside>`)
      } else {
        bodyHtml.push(`<p>${formatInline(block.text)}</p>`)
      }
    } else if (block.type === "ol") {
      bodyHtml.push(block.start && block.start > 1 ? `<ol start="${block.start}">` : "<ol>")
      for (const item of block.items) {
        const subHtml = item.sub
          .map((subLine) => {
            if (subLine.startsWith("- ")) return `<div class="sub-bullet">${formatInline(subLine.slice(2))}</div>`
            return `<div class="sub-line">${formatInline(subLine)}</div>`
          })
          .join("")
        bodyHtml.push(`<li><span>${formatInline(item.text)}</span>${subHtml}</li>`)
      }
      bodyHtml.push("</ol>")
    } else if (block.type === "ul") {
      bodyHtml.push("<ul>")
      for (const item of block.items) {
        bodyHtml.push(`<li>${formatInline(item)}</li>`)
      }
      bodyHtml.push("</ul>")
    } else if (block.type === "table") {
      const rows = block.lines
        .filter((r) => !/^\|[\s-|]+\|$/.test(r))
        .map((r) =>
          r
            .slice(1, -1)
            .split("|")
            .map((cell) => cell.trim()),
        )
      if (rows.length >= 2) {
        const [head, ...rest] = rows
        bodyHtml.push("<table><thead><tr>")
        for (const h of head) bodyHtml.push(`<th>${formatInline(h)}</th>`)
        bodyHtml.push("</tr></thead><tbody>")
        for (const row of rest) {
          bodyHtml.push("<tr>")
          for (const cell of row) bodyHtml.push(`<td>${formatInline(cell)}</td>`)
          bodyHtml.push("</tr>")
        }
        bodyHtml.push("</tbody></table>")
      }
    }
  }
  if (inDay) bodyHtml.push("</section>")

  return bodyHtml.join("\n")
}

export async function buildPlaybookPdf({
  sourceMd = SOURCE_MD,
  outputPdf = OUTPUT_PDF,
} = {}) {
  const markdown = readFileSync(sourceMd, "utf8")
  const sansFontUrl = pathToFileURL(resolve(ROOT, "public/delivery-proof/fonts/instrument-sans.woff2")).href
  const serifFontUrl = pathToFileURL(resolve(ROOT, "public/delivery-proof/fonts/instrument-serif.woff2")).href
  const contentHtml = markdownToHtml(markdown)

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>7-Day Launch Playbook — Creator Launch OS</title>
<style>
  @font-face {
    font-family: "Instrument Sans";
    src: url("${sansFontUrl}") format("woff2");
    font-weight: 400 700;
    font-style: normal;
  }
  @font-face {
    font-family: "Instrument Serif";
    src: url("${serifFontUrl}") format("woff2");
    font-weight: 400;
    font-style: normal;
  }
  @page {
    size: A4;
    margin: 18mm 18mm 20mm 18mm;
    background: #fbf9f5;
  }
  @page :first {
    margin: 0;
    background: #fbf9f5;
  }
  :root {
    --paper: #fbf9f5;
    --paper-laid: #f4f0e7;
    --ink: #221f1b;
    --muted: #575148;
    --rule: #d5cfc2;
    --signal: #c8322a;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: "Instrument Sans", Arial, sans-serif;
    font-size: 10pt;
    line-height: 1.52;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .cover {
    width: 210mm;
    height: 297mm;
    padding: 20mm 20mm 18mm;
    background: var(--paper);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    page-break-after: always;
    break-after: page;
  }
  .cover-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid var(--ink);
    padding-bottom: 6mm;
    font-size: 8.5pt;
    color: var(--muted);
    letter-spacing: 0.04em;
  }
  .mark {
    display: inline-flex;
    align-items: center;
    gap: 2.5mm;
    color: var(--ink);
    font-weight: 600;
  }
  .dot {
    width: 2.8mm;
    height: 2.8mm;
    border-radius: 999px;
    background: var(--signal);
    display: inline-block;
  }
  .cover-main {
    margin: 12mm 0;
  }
  .edition-eyebrow {
    font-size: 9pt;
    color: var(--muted);
    font-weight: 600;
    margin: 0 0 4mm 0;
  }
  h1 {
    font-family: "Instrument Serif", Georgia, serif;
    font-weight: 400;
    font-size: 46pt;
    line-height: 0.96;
    letter-spacing: -0.02em;
    margin: 0 0 7mm 0;
    max-width: 145mm;
  }
  .deck {
    font-size: 12.5pt;
    line-height: 1.48;
    color: var(--muted);
    max-width: 132mm;
    margin: 0 0 10mm 0;
  }
  .index-card {
    border-top: 1px solid var(--ink);
    border-bottom: 1px solid var(--ink);
    padding: 5mm 0;
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 3mm 10mm;
    font-size: 9pt;
  }
  .index-row {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid var(--rule);
    padding: 1.5mm 0;
  }
  .index-row:nth-last-child(-n+2) {
    border-bottom: 0;
  }
  .index-label {
    color: var(--muted);
  }
  .index-val {
    font-weight: 600;
    color: var(--ink);
  }
  .cover-foot {
    border-top: 1px solid var(--rule);
    padding-top: 5mm;
    display: flex;
    justify-content: space-between;
    font-size: 8.5pt;
    color: var(--muted);
  }
  .body-wrap {
    padding: 0;
    background: var(--paper);
  }
  .day-section {
    margin-bottom: 8mm;
    padding-bottom: 6mm;
    border-bottom: 1px solid var(--rule);
    background: var(--paper);
  }
  .day-section:last-child {
    border-bottom: 0;
    margin-bottom: 0;
  }
  .day-head {
    break-after: avoid;
    page-break-after: avoid;
    break-inside: avoid;
  }
  .day-kicker {
    font-size: 8.5pt;
    font-weight: 600;
    color: var(--muted);
    margin: 0 0 1.5mm 0;
  }
  h2 {
    font-family: "Instrument Serif", Georgia, serif;
    font-weight: 400;
    font-size: 22pt;
    line-height: 1.08;
    letter-spacing: -0.015em;
    margin: 0 0 3.5mm 0;
    color: var(--ink);
  }
  p {
    margin: 0 0 3mm 0;
    max-width: 158mm;
  }
  ol, ul {
    margin: 2.5mm 0 4mm 0;
    padding-left: 5.5mm;
  }
  li {
    margin-bottom: 2.2mm;
  }
  .sub-line {
    margin-top: 1.2mm;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 8.5pt;
    background: var(--paper-laid);
    border-left: 2px solid var(--ink);
    padding: 1.4mm 2.8mm;
    word-break: break-word;
  }
  .sub-bullet {
    margin-top: 1.2mm;
    padding-left: 3mm;
    color: var(--muted);
    font-size: 9.6pt;
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 8.7pt;
    background: var(--paper-laid);
    padding: 0.3mm 1.2mm;
    border-radius: 2px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 3.5mm 0 4.5mm 0;
    font-size: 9.2pt;
    break-inside: avoid;
  }
  th, td {
    text-align: left;
    padding: 2.2mm 2.5mm;
    border-bottom: 1px solid var(--rule);
    vertical-align: top;
  }
  th {
    border-bottom: 1.5px solid var(--ink);
    font-weight: 600;
    color: var(--ink);
  }
  .evidence-box {
    margin-top: 3mm;
    padding: 2.8mm 3.5mm;
    background: var(--paper-laid);
    border-left: 2.5px solid var(--signal);
    font-size: 9.4pt;
    break-inside: avoid;
  }
  .stop-box {
    margin-top: 3mm;
    padding: 3.5mm 4mm;
    background: var(--ink);
    color: var(--paper);
    font-size: 9.6pt;
    break-inside: avoid;
  }
  .stop-box code {
    background: #38332d;
    color: var(--paper);
  }
</style>
</head>
<body>
  <section class="cover">
    <div class="cover-top">
      <span class="mark"><span class="dot"></span>GenCreator / Creator Launch OS</span>
      <span>Commercial Kit · 01</span>
    </div>
    <div class="cover-main">
      <p class="edition-eyebrow">Edition 01 · Seven-day operator playbook</p>
      <h1>From fresh clone to verified first order.</h1>
      <p class="deck">
        Seven sequenced days to deploy the MIT storefront, lock canonical product facts, collect price-band evidence, rehearse signed HMAC delivery and refund revocation locally, and clear one real-card test without guesswork.
      </p>
      <div class="index-card">
        <div class="index-row"><span class="index-label">Product SKU</span><span class="index-val">sku_creator_launch_os_v1</span></div>
        <div class="index-row"><span class="index-label">Kit version</span><span class="index-val">v1.1.0</span></div>
        <div class="index-row"><span class="index-label">Source authority</span><span class="index-val">01-launch-playbook.md</span></div>
        <div class="index-row"><span class="index-label">Primary activation</span><span class="index-val">delivery_opened</span></div>
        <div class="index-row"><span class="index-label">Day 1 proof</span><span class="index-val">pnpm verify (0 secrets)</span></div>
        <div class="index-row"><span class="index-label">Day 5 proof</span><span class="index-val">pnpm commerce:rehearse</span></div>
      </div>
    </div>
    <div class="cover-foot">
      <span>Authored in frankxai/creator-launch-os</span>
      <span>Edition 01 · v1.1.0 · MIT core + Commercial Kit</span>
    </div>
  </section>
  <main class="body-wrap">
    ${contentHtml}
  </main>
</body>
</html>`

  mkdirSync(dirname(outputPdf), { recursive: true })
  let browser
  let connectedViaHub = false
  try {
    const probe = await fetch("http://localhost:9223/json/version", {
      signal: AbortSignal.timeout(1200),
    })
    if (probe.ok) {
      const info = await probe.json()
      browser = await chromium.connectOverCDP(info.webSocketDebuggerUrl)
      connectedViaHub = true
    }
  } catch {
    // CDP Hub not running; fall back to configured executablePath / default Chromium.
  }
  if (!browser) {
    const candidates = [
      process.env.PLAYWRIGHT_CHROME_PATH,
      process.env.LOCALAPPDATA
        ? resolve(process.env.LOCALAPPDATA, "ms-playwright/chromium-1255/chrome-win64/chrome.exe")
        : null,
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    ].filter(Boolean)
    const executablePath = candidates.find((candidate) => {
      try {
        return readFileSync(candidate, { flag: "r" }) !== null
      } catch {
        return false
      }
    })
    browser = await chromium.launch({
      headless: true,
      executablePath: executablePath || undefined,
    })
  }
  try {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.setContent(html, { waitUntil: "load" })
    await page.evaluate(() => document.fonts.ready)
    await page.pdf({
      path: outputPdf,
      format: "A4",
      printBackground: true,
      displayHeaderFooter: true,
      headerTemplate:
        '<div style="font-family: sans-serif; font-size: 7.5pt; color: #575148; width: 100%; padding: 0 18mm; display: flex; justify-content: space-between;"><span>Creator Launch OS — 7-Day Launch Playbook</span><span>sku_creator_launch_os_v1</span></div>',
      footerTemplate:
        '<div style="font-family: sans-serif; font-size: 7.5pt; color: #575148; width: 100%; padding: 0 18mm; display: flex; justify-content: space-between;"><span>GenCreator / Commercial Kit 01</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
    })
    await context.close()
  } finally {
    if (!connectedViaHub) {
      await browser.close()
    }
  }

  return outputPdf
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const path = await buildPlaybookPdf()
  console.log("Built print-grade playbook PDF:", path)
}
