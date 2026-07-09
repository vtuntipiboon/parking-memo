import { test, expect } from '@playwright/test'
import { gotoFresh, createMemo } from './helpers'

test.beforeEach(async ({ page }) => {
  await gotoFresh(page)
})

test.describe('Detail screen', () => {
  test('opens detail with image, badges, coords and Maps link', async ({
    page,
  }) => {
    await createMemo(page, { level: 'B2', section: 'A-12', note: 'pillar 7' })
    await page.getByTestId('memo-open').click()

    await expect(page.getByText('Level: B2')).toBeVisible()
    await expect(page.getByText('Section: A-12')).toBeVisible()
    await expect(page.getByText('pillar 7')).toBeVisible()
    await expect(page.getByRole('img', { name: 'Parking spot' })).toBeVisible()

    const maps = page.getByRole('link', { name: /Open in Maps/ })
    await expect(maps).toBeVisible()
    // Emulated device is iOS (WebKit) → Apple Maps deep link.
    await expect(maps).toHaveAttribute('href', /maps\.apple\.com\/\?ll=13\.7563,100\.5018/)
    await expect(maps).toHaveAttribute('target', '_blank')
  })

  test('Back returns to History', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    await page.getByTestId('memo-open').click()
    await page.getByRole('button', { name: 'Back' }).click()
    await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
  })

  test('unknown id shows a not-found message', async ({ page }) => {
    await page.goto('/#/detail/does-not-exist')
    await expect(page.getByText('This memo no longer exists.')).toBeVisible()
  })
})

test.describe('Delete', () => {
  test('delete from history list via confirm modal', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    await page.getByRole('button', { name: 'Delete memo' }).click()

    await expect(page.getByRole('dialog')).toBeVisible()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete' })
      .click()

    await expect(page.getByText('Memo deleted')).toBeVisible()
    await expect(page.getByText('No parking spots yet')).toBeVisible()
  })

  test('cancel keeps the memo', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    await page.getByRole('button', { name: 'Delete memo' }).click()
    await page.getByRole('button', { name: 'Cancel' }).click()

    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
  })

  test('delete from detail redirects to History', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    await page.getByTestId('memo-open').click()
    await page.getByRole('button', { name: 'Delete Memo' }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete' })
      .click()

    await expect(page.getByText('Memo deleted')).toBeVisible()
    await expect(page.getByText('No parking spots yet')).toBeVisible()
  })

  test('deletion persists after reload', async ({ page }) => {
    await createMemo(page, { level: 'B2' })
    await page.getByRole('button', { name: 'Delete memo' }).click()
    await page
      .getByRole('dialog')
      .getByRole('button', { name: 'Delete' })
      .click()
    await expect(page.getByText('No parking spots yet')).toBeVisible()

    await page.reload()
    await page.getByTestId('nav-history').click()
    await expect(page.getByTestId('memo-card')).toHaveCount(0)
  })
})
