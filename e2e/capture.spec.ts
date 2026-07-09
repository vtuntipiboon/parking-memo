import { test, expect } from '@playwright/test'
import {
  gotoFresh,
  captureLocation,
  attachPhoto,
  fillLabels,
} from './helpers'

test.beforeEach(async ({ page }) => {
  await gotoFresh(page)
})

test.describe('Capture screen', () => {
  test('shows header and all three capture cards', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Spot Memo' })).toBeVisible()
    await expect(page.getByText('Remember where you parked')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Location' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Photo' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Label' })).toBeVisible()
  })

  test('Save button is disabled until something is entered', async ({ page }) => {
    const save = page.getByRole('button', { name: 'Save Memo' })
    await expect(save).toBeDisabled()

    await fillLabels(page, { level: 'B2' })
    await expect(save).toBeEnabled()
  })

  test('captures geolocation and displays coordinates + accuracy', async ({
    page,
  }) => {
    await captureLocation(page)
    // Fixed test coordinates from playwright.config.ts (Bangkok).
    await expect(page.getByText(/13\.75630, 100\.50180/)).toBeVisible()
    await expect(page.getByText(/±12 m/)).toBeVisible()
    // Button label flips to "Update Location" after first capture.
    await expect(
      page.getByRole('button', { name: 'Update Location' }),
    ).toBeVisible()
  })

  test('attaches a photo and shows a preview with Change control', async ({
    page,
  }) => {
    await attachPhoto(page)
    await expect(page.getByRole('img', { name: 'Parking spot' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Change' })).toBeVisible()
  })

  test('label inputs enforce maxlength', async ({ page }) => {
    const level = page.getByTestId('level-input')
    await level.fill('ABCDEFGHIJ') // 10 chars, max 8
    await expect(level).toHaveValue('ABCDEFGH')

    const section = page.getByTestId('section-input')
    await section.fill('12345678901234') // 14 chars, max 10
    await expect(section).toHaveValue('1234567890')
  })
})
