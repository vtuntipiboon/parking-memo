import { test, expect } from '@playwright/test'
import { gotoFresh, createMemo } from './helpers'

test.beforeEach(async ({ page }) => {
  await gotoFresh(page)
})

test.describe('Navigation', () => {
  test('bottom nav switches between Capture and History', async ({ page }) => {
    await page.getByTestId('nav-history').click()
    await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()

    await page.getByTestId('nav-capture').click()
    await expect(page.getByRole('heading', { name: 'Spot Memo' })).toBeVisible()
  })

  test('deep link to #/history renders History', async ({ page }) => {
    await page.goto('/#/history')
    await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
  })

  test('unknown hash falls back to Capture', async ({ page }) => {
    await page.goto('/#/nonsense')
    await expect(page.getByRole('heading', { name: 'Spot Memo' })).toBeVisible()
  })

  test('browser back returns to previous screen', async ({ page }) => {
    await page.getByTestId('nav-history').click()
    await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { name: 'Spot Memo' })).toBeVisible()
  })
})

test.describe('UI / UX', () => {
  test('no horizontal scroll on a mobile viewport', async ({ page }) => {
    await createMemo(page, { level: 'B2', section: 'A-12', note: 'x'.repeat(60) })
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    )
    expect(overflow).toBe(false)
  })

  test('cards carry the 3D hard-shadow style', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    const card = page.getByTestId('memo-card')
    const shadow = await card.evaluate(
      (el) => getComputedStyle(el).boxShadow,
    )
    // 4px 4px 0 0 ink -> rgb(26, 26, 46) with no blur.
    expect(shadow).toContain('rgb(26, 26, 46)')
  })

  test('toast auto-dismisses after a few seconds', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    // "Parking spot saved!" was shown by createMemo; it should clear.
    await expect(page.getByText('Parking spot saved!')).toBeHidden({
      timeout: 4000,
    })
  })

  test('active nav tab is emphasized', async ({ page }) => {
    // On Capture, the New tab is full-ink; History tab is dimmed.
    const captureTab = page.getByTestId('nav-capture')
    await expect(captureTab).toHaveClass(/text-ink(?!\/)/)
  })
})
