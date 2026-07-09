import { test, expect } from '@playwright/test'
import { gotoFresh, createMemo } from './helpers'

test.beforeEach(async ({ page }) => {
  await gotoFresh(page)
})

test.describe('Empty state', () => {
  test('shows illustration + New Memo CTA when there are no memos', async ({
    page,
  }) => {
    await page.getByTestId('nav-history').click()
    await expect(page.getByText('No parking spots yet')).toBeVisible()
    await expect(page.getByText('0 saved spots')).toBeVisible()
    // Search bar is hidden while empty.
    await expect(
      page.getByPlaceholder('Search level, section, note…'),
    ).toHaveCount(0)
  })

  test('empty-state CTA navigates back to Capture', async ({ page }) => {
    await page.getByTestId('nav-history').click()
    await page.getByRole('button', { name: 'New Memo' }).click()
    await expect(page.getByRole('heading', { name: 'Spot Memo' })).toBeVisible()
  })
})

test.describe('Search / filter', () => {
  test.beforeEach(async ({ page }) => {
    await createMemo(page, { level: 'B2', section: 'A-12', note: 'by elevator' })
    await page.getByTestId('nav-capture').click()
    await createMemo(page, { level: 'P3', section: 'X-99', note: 'near ramp' })
  })

  test('filters by level (case-insensitive)', async ({ page }) => {
    await page.getByPlaceholder('Search level, section, note…').fill('b2')
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
    await expect(page.getByText('L: B2')).toBeVisible()
  })

  test('filters by section', async ({ page }) => {
    await page.getByPlaceholder('Search level, section, note…').fill('X-99')
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
    await expect(page.getByText('S: X-99')).toBeVisible()
  })

  test('filters by note text', async ({ page }) => {
    await page.getByPlaceholder('Search level, section, note…').fill('ramp')
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
    await expect(page.getByText('L: P3')).toBeVisible()
  })

  test('shows no-match message and restores list when cleared', async ({
    page,
  }) => {
    const search = page.getByPlaceholder('Search level, section, note…')
    await search.fill('zzzzz')
    await expect(page.getByText(/No memos match/)).toBeVisible()
    await expect(page.getByTestId('memo-card')).toHaveCount(0)

    await search.fill('')
    await expect(page.getByTestId('memo-card')).toHaveCount(2)
  })
})
