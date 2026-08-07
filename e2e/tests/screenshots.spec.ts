import { mkdirSync } from 'node:fs'
import path from 'node:path'
import { test, type Page } from '@playwright/test'

// Captures the images embedded in the README guide (npm run shots).
// Screenshots are part of the docs pipeline, not the test suite — the default
// `npm test` excludes @shots and `npm run shots` runs only these.

const outDir = path.resolve(import.meta.dirname, '../../client/public/screenshots')
mkdirSync(outDir, { recursive: true })

const pages = [
  { route: '/', name: 'guide' },
  { route: '/carousel', name: 'carousel' },
  { route: '/form', name: 'form' },
  { route: '/pagination', name: 'pagination' },
  { route: '/dos-donts', name: 'dos-donts' },
]

// Walk the page so every whileInView card has entered, then let springs settle.
async function settleAnimations(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(1200)
}

for (const { route, name } of pages) {
  test(`${name} @shots`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(route)
    await page.waitForLoadState('networkidle')
    await settleAnimations(page)
    await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: true })
  })
}
