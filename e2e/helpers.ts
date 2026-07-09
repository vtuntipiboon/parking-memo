import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { expect, type Page } from '@playwright/test'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
export const FIXTURE_IMAGE = path.join(__dirname, 'fixtures', 'spot.jpg')

/**
 * Open the app on a clean slate: clears IndexedDB + reloads so each test
 * starts with zero memos. Waits for the capture screen to be ready.
 */
export async function gotoFresh(page: Page): Promise<void> {
  await page.goto('/')
  await page.evaluate(async () => {
    // Wipe the app's IndexedDB database.
    await new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('parking-memo-db')
      req.onsuccess = req.onerror = req.onblocked = () => resolve()
    })
  })
  await page.goto('/#/capture')
  await page.reload()
  await expect(
    page.getByRole('heading', { name: 'Spot Memo' }),
  ).toBeVisible()
}

/** Capture GPS location and wait for the coordinates to render. */
export async function captureLocation(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Capture Location' }).click()
  await expect(page.getByText(/±\d+ m/)).toBeVisible()
}

/** Attach the fixture photo and wait for the preview + Change button. */
export async function attachPhoto(page: Page): Promise<void> {
  await page.getByTestId('photo-input').setInputFiles(FIXTURE_IMAGE)
  await expect(page.getByRole('button', { name: 'Change' })).toBeVisible()
}

/** Fill the label fields. */
export async function fillLabels(
  page: Page,
  opts: { level?: string; section?: string; note?: string },
): Promise<void> {
  if (opts.level !== undefined)
    await page.getByTestId('level-input').fill(opts.level)
  if (opts.section !== undefined)
    await page.getByTestId('section-input').fill(opts.section)
  if (opts.note !== undefined)
    await page.getByTestId('note-input').fill(opts.note)
}

/**
 * Create a memo end-to-end from the capture screen and land on History.
 * Defaults include location + photo + labels.
 */
export async function createMemo(
  page: Page,
  opts: {
    level?: string
    section?: string
    note?: string
    withLocation?: boolean
    withPhoto?: boolean
  } = {},
): Promise<void> {
  const {
    level = 'B2',
    section = 'A-12',
    note,
    withLocation = true,
    withPhoto = true,
  } = opts

  if (withLocation) await captureLocation(page)
  if (withPhoto) await attachPhoto(page)
  await fillLabels(page, { level, section, note })

  await page.getByRole('button', { name: 'Save Memo' }).click()
  // Toast may still be fading from a previous save; assert on the reliable
  // end-state (landing on History) rather than the transient toast.
  await expect(page.getByText('Parking spot saved!').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible()
  // Let any toast fully dismiss so back-to-back saves don't overlap.
  await page.getByText('Parking spot saved!').first().waitFor({
    state: 'hidden',
    timeout: 4000,
  })
}
