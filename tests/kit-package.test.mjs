import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8")
const present = (path) => existsSync(new URL(`../${path}`, import.meta.url))
const core = JSON.parse(read("release/package-manifest.json"))
const facts = JSON.parse(read("offer.facts.json"))
// The free MIT package deliberately excludes every commercial/ file, so a buyer who extracts the
// release ZIP runs this suite without them. Reading the kit at module top level made the whole file
// fail with ENOENT there, which meant the packaged template could not pass `pnpm test` at all.
const commercialPresent = present("commercial/kit/kit.manifest.json")
const withoutCommercial = commercialPresent ? false : "commercial/ is not present (free MIT package)"

test("the free core never ships or imports commercial content", () => {
  assert.deepEqual(core.files.filter((path) => path.startsWith("commercial/")), [])
  for (const path of core.files.filter((file) => /\.(tsx?|mjs)$/.test(file))) {
    assert.doesNotMatch(read(path), /from ["'][^"']*commercial\//, path)
  }
})

test("the Commercial Kit and the free MIT package never overlap", { skip: withoutCommercial }, () => {
  const kit = JSON.parse(read("commercial/kit/kit.manifest.json"))
  assert.equal(kit.sku_id, facts.sku_id)
  assert.equal(kit.license, facts.kit.license)
  for (const path of kit.files) {
    assert.ok(path.startsWith("commercial/"), path)
    assert.ok(read(path).length > 0, path)
  }
})

test("the kit page derives its refund window from the facts", () => {
  assert.match(read("app/kit/page.tsx"), /offer\.refund\.window_days/)
})

test("public policy text agrees with the facts it restates", { skip: withoutCommercial }, () => {
  assert.match(read(facts.refund.policy), new RegExp(`within ${facts.refund.window_days} days`))
  assert.ok(read(facts.support.policy).includes("Commercial Kit buyers"))
})
