import { test, expect } from '@playwright/test'
import { gotoFresh, createMemo, fillLabels } from './helpers'

test.beforeEach(async ({ page }) => {
  await gotoFresh(page)
})

test.describe('Save + History', () => {
  test('full save flow shows toast, redirects, and lists the memo', async ({
    page,
  }) => {
    await createMemo(page, { level: 'B2', section: 'A-12' })

    await expect(page.getByText('1 saved spot')).toBeVisible()
    const card = page.getByTestId('memo-card')
    await expect(card).toHaveCount(1)
    await expect(card.getByText('L: B2')).toBeVisible()
    await expect(card.getByText('S: A-12')).toBeVisible()
  })

  test('memo persists across a page reload', async ({ page }) => {
    await createMemo(page, { level: 'C1', section: 'Z-9' })
    await page.reload()
    await page.getByTestId('nav-history').click()
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
    await expect(page.getByText('L: C1')).toBeVisible()
  })

  test('newest memo appears first', async ({ page }) => {
    await createMemo(page, { level: 'FIRST', section: 's1' })
    await page.getByTestId('nav-capture').click()
    await createMemo(page, { level: 'SECOND', section: 's2' })

    const cards = page.getByTestId('memo-card')
    await expect(cards).toHaveCount(2)
    await expect(cards.first().getByText('L: SECOND')).toBeVisible()
  })

  test('can save a minimal memo with only a label', async ({ page }) => {
    await fillLabels(page, { level: 'B3' })
    await page.getByRole('button', { name: 'Save Memo' }).click()
    await expect(page.getByText('Parking spot saved!')).toBeVisible()
    await expect(page.getByTestId('memo-card')).toHaveCount(1)
  })

  test('memo without a label shows "No label"', async ({ page }) => {
    await createMemo(page, { level: '', section: '' })
    await expect(page.getByText('No label')).toBeVisible()
  })

  test('count uses correct singular/plural', async ({ page }) => {
    await createMemo(page, { level: 'A' })
    await expect(page.getByText('1 saved spot')).toBeVisible()

    await page.getByTestId('nav-capture').click()
    await createMemo(page, { level: 'B' })
    await expect(page.getByText('2 saved spots')).toBeVisible()
  })
})
