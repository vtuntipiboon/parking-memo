import { defineConfig, devices } from '@playwright/test'

const PORT = 5178
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    // App is mobile-first — emulate an iPhone-ish device by default.
    ...devices['iPhone 13'],
    // Grant location up front; individual tests set the coordinates.
    permissions: ['geolocation'],
    geolocation: { latitude: 13.7563, longitude: 100.5018, accuracy: 12 },
    locale: 'en-US',
    timezoneId: 'Asia/Bangkok',
  },
  projects: [
    { name: 'mobile', use: {} },
  ],
  webServer: {
    command: `npm run dev -- --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
