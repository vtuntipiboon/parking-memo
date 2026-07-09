# 🅿️ Spot Memo

A mobile-first PWA to remember where you parked. Capture your parking spot's
location, snap a photo, label the level/section, and browse your history — all
stored locally on your device, works offline, installable to your home screen.

Built with a **3D cartoon** look (hard-shadow "sticker" cards + hand-drawn SVG).

## Features

- 📍 **Location** — one-tap GPS capture with accuracy readout
- 📷 **Photo** — camera on mobile / file picker on desktop, auto-compressed
- 🏷️ **Label** — free-text Level (e.g. `B2`) + Section (e.g. `A-12`) + note
- 🕘 **History** — searchable list of past spots, view detail, delete
- 🗺️ **Open in Maps** — links out to Apple/Google Maps at the saved coordinates
- 📲 **PWA** — installable, offline-capable (service worker + IndexedDB)

## Tech

Vite · Svelte 5 · TypeScript · Tailwind CSS v4 · idb (IndexedDB) ·
lucide-svelte · vite-plugin-pwa. No backend — all data lives in the browser.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # type-check (svelte-check)
npm run build      # production build + service worker
npm run preview    # serve the built app
npm run test:e2e   # Playwright UI/UX tests (WebKit, mobile viewport)
```

### End-to-end tests

Playwright drives the app in a **WebKit** engine at an **iPhone-sized** viewport
(closest to the iOS Safari target), with geolocation permission + a fixed
position granted from the config. Camera input is exercised by uploading a real
JPEG fixture. 32 specs cover capture, save, history, search, detail, delete,
navigation, empty state, and the 3D/responsive UI.

```bash
npm run test:e2e          # run headless
npm run test:e2e:ui       # interactive UI mode
npm run test:e2e:report   # open the last HTML report
```

First run only: `npx playwright install webkit` to download the browser.

> Geolocation and camera require a secure context. `localhost` works; to test on
> a phone over LAN, run `npm run dev -- --host` behind HTTPS (e.g. a tunnel).

## Data

Each memo (`id`, `createdAt`, `location`, photo `Blob`, `level`, `section`,
`note`) is stored in the `parking-memo-db` IndexedDB store. Photos are kept as
JPEG Blobs (downscaled to 1920px, quality 0.82) so storage stays small.
