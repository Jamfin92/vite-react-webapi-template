import { expect, test } from '@playwright/test'

test.describe('guide (bento README)', () => {
  test('renders the parsed README as cards and proves the server pipe', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { name: 'vite-react-webapi-template' })).toBeVisible()
    // one card per README section, each with its step chip
    await expect(page.getByText('Step 1', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Init the repo' })).toBeVisible()
    // the live-wire card round-trips /api/hello through the Vite proxy
    await expect(page.getByText(/The server says/)).toBeVisible()
  })
})

test.describe('carousel', () => {
  test('advances slides and updates the counter', async ({ page }) => {
    await page.goto('/carousel')
    await expect(page.getByText('Slide 1 of 5')).toBeVisible()
    await page.getByRole('button', { name: 'Next slide' }).click()
    await expect(page.getByText('Slide 2 of 5')).toBeVisible()
    await page.getByRole('button', { name: 'Previous slide' }).click()
    await expect(page.getByText('Slide 1 of 5')).toBeVisible()
  })
})

test.describe('form', () => {
  test('shows zod errors for invalid input', async ({ page }) => {
    await page.goto('/form')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByText('Name must be at least 2 characters.')).toBeVisible()
    await expect(page.getByText('Enter a valid email address.')).toBeVisible()
    await expect(page.getByText('Message must be at least 10 characters.')).toBeVisible()
  })

  test('submits a valid form to the server', async ({ page }) => {
    await page.goto('/form')
    await page.getByLabel('Name').fill('Playwright')
    await page.getByLabel('Email').fill('e2e@example.dev')
    await page.getByLabel('Message').fill('This message is long enough to pass validation.')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByText(/Received by the server at/)).toBeVisible()
  })
})

test.describe('pagination', () => {
  test('serves page 1 from the server and navigates by click', async ({ page }) => {
    await page.goto('/pagination')
    await expect(page.getByRole('heading', { name: 'react', exact: true })).toBeVisible()
    await page.getByRole('link', { name: '2', exact: true }).click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByRole('heading', { name: 'react-router', exact: true })).toBeVisible()
  })

  test('deep-links to a page via the URL', async ({ page }) => {
    await page.goto('/pagination?page=4')
    await expect(page.getByRole('heading', { name: 'motion', exact: true })).toBeVisible()
    // Previous is enabled, Next is disabled on the last page
    await expect(page.getByRole('link', { name: /next page/i })).toHaveAttribute('aria-disabled', 'true')
  })
})

test.describe("dos & don'ts", () => {
  test('renders every rule with a Don\'t/Do pair', async ({ page }) => {
    await page.goto('/dos-donts')
    await expect(page.getByRole('heading', { name: /React dos & don'ts/ })).toBeVisible()
    await expect(page.getByText("Don't", { exact: true })).toHaveCount(6)
    await expect(page.getByText('Do', { exact: true })).toHaveCount(6)
  })
})
