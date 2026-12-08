import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"

test("the proof page passes accessibility, reflow, downloads, and touch targets at desktop and phone", async ({ page, request }, info) => {
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    const response = await page.goto("/proof", { waitUntil: "networkidle" })
    expect(response.status()).toBe(200)
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator("h1")).toHaveCount(1)

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),
    ).toBe(true)

    const a11y = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
    expect(a11y.violations).toEqual([])

    const navTargets = await page.locator("header nav a").evaluateAll((links) =>
      links.map((el) => Math.round(el.getBoundingClientRect().height)),
    )
    for (const h of navTargets) {
      expect(h).toBeGreaterThanOrEqual(44)
    }

    await page.screenshot({ path: info.outputPath(`proof-${width}.png`), fullPage: true, animations: "disabled" })
  }

  for (const assetPath of [
    "/delivery-proof/delivery-proof.pdf",
    "/delivery-proof/verification-skill.zip",
    "/delivery-proof/index.html",
    "/exports/figma/creator-launch-os-kit-cover.svg",
    "/exports/figma/creator-launch-os-architecture-sheet.svg",
    "/agent-manifest.json",
    "/.well-known/creator-launch-os.json",
  ]) {
    const res = await request.get(assetPath)
    expect(res.status(), `${assetPath} must return 200`).toBe(200)
  }

  expect(errors).toEqual([])
})

test("the 4-field waitlist on /kit fails closed at 503 when storage is unconfigured", async ({ page, request }) => {
  const statusRes = await request.get("/api/waitlist")
  expect(statusRes.status()).toBe(200)
  const statusJson = await statusRes.json()
  expect(statusJson.configured).toBe(false)
  expect(statusJson.adapter).toBe("unconfigured")

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto("/kit", { waitUntil: "networkidle" })
  await expect(page.locator("[data-waitlist-storage='unconfigured']")).toBeVisible()

  await page.getByLabel("1. Email address").fill("indie.builder@example.invalid")
  await page.getByRole("button", { name: "$25 – $99" }).click()
  await page.getByRole("button", { name: "Indie AI builder" }).click()
  await page.getByLabel("4. What digital product are you shipping?").fill("Selling a CLI tool and PDF manual")
  await page.getByRole("checkbox").check()

  const postPromise = page.waitForResponse((res) => res.url().includes("/api/waitlist") && res.request().method() === "POST")
  await page.getByRole("button", { name: "Submit waitlist response" }).click()
  const postRes = await postPromise
  expect(postRes.status()).toBe(503)
  await expect(page.getByRole("alert", { name: "Waitlist submission error" })).toContainText(
    "Waitlist persistence is not configured",
  )
})

test("home page renders cleanly in Territory B at 1440px and 390px with keyboard focus and reduced motion", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    const res = await page.goto("/", { waitUntil: "networkidle" })
    expect(res.status()).toBe(200)
    await page.evaluate(() => document.fonts.ready)
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),
    ).toBe(true)
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(bg).toBe("rgb(251, 249, 245)")
    await page.screenshot({ path: info.outputPath(`home-${width}.png`), fullPage: true, animations: "disabled" })
  }
  await page.keyboard.press("Tab")
  await expect(page.locator(":focus")).toHaveText("Skip to content")

  for (const route of ["/products/systems-field-guide", "/products/studio-notes", "/studio", "/checkout/systems-field-guide"]) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
      const res = await page.goto(route, { waitUntil: "networkidle" })
      expect(res.status()).toBe(200)
      await page.evaluate(() => document.fonts.ready)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1),
      ).toBe(true)
      const a11y = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze()
      expect(a11y.violations, `Axe violations on ${route} at ${width}px`).toEqual([])
    }
  }
})
