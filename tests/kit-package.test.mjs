import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")

test("the free MIT package lists no commercial files", () => {
  const core = JSON.parse(read("release/package-manifest.json"))
  assert.deepEqual(core.files.filter((path) => path.startsWith("commercial/")), [])
})

test("an extracted MIT package carries no part of the Commercial Kit", async () => {
  const { existsSync } = await import("node:fs")
  const kitPresent = existsSync(new URL("../commercial/kit/kit.manifest.json", import.meta.url))
  if (kitPresent) {
    const core = JSON.parse(read("release/package-manifest.json"))
    assert.ok(core.files.includes("release/package-manifest.json"))
    return
  }
  assert.equal(existsSync(new URL("../commercial", import.meta.url)), false)
})

test("the Commercial Kit and the free MIT package never overlap", async (t) => {
  const { existsSync } = await import("node:fs")
  if (!existsSync(new URL("../commercial/kit/kit.manifest.json", import.meta.url))) {
    t.skip("MIT package: commercial/ is intentionally absent")
    return
  }
  const facts = JSON.parse(read("offer.facts.json"))
  const kit = JSON.parse(read("commercial/kit/kit.manifest.json"))
  assert.equal(kit.sku_id, facts.sku_id)
  assert.equal(kit.license, facts.kit.license)
  for (const path of kit.files) {
    assert.ok(path.startsWith("commercial/"), path)
    assert.ok(read(path).length > 0, path)
    assert.doesNotMatch(path, /gsap/i, "GSAP must stay strictly out of the paid Commercial Kit")
  }
  assert.ok(kit.files.includes("commercial/kit/01-launch-playbook.pdf"))
  assert.ok(kit.files.includes("commercial/kit/07-notion-import-desk/01-Launch-Checklist.md"))
})

test("the free core never imports commercial files", () => {
  const core = JSON.parse(read("release/package-manifest.json"))
  for (const path of core.files.filter((file) => /\.(tsx?|mjs)$/.test(file))) {
    assert.doesNotMatch(read(path), /from ["'][^"']*commercial\//, path)
  }
})

test("public policy text agrees with the facts it restates", async (t) => {
  const { existsSync } = await import("node:fs")
  if (!existsSync(new URL("../commercial/kit/kit.manifest.json", import.meta.url))) {
    t.skip("MIT package: commercial/ is intentionally absent")
    return
  }
  const facts = JSON.parse(read("offer.facts.json"))
  assert.match(read(facts.refund.policy), new RegExp(`within ${facts.refund.window_days} days`))
  assert.match(read("app/kit/page.tsx"), /offer\.refund\.window_days/)
  assert.ok(read(facts.support.policy).includes("Commercial Kit buyers"))
})

test("the offer page still restates the refund window in the MIT package", () => {
  assert.match(read("app/kit/page.tsx"), /offer\.refund\.window_days/)
})
