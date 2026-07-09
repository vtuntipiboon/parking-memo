# Spot Memo — Test Plan

Manual + exploratory test plan covering every feature. Organized by feature area.
Legend: **P0** = must pass (core flow), **P1** = important, **P2** = edge/polish.

## Test Environments

| Env | Notes |
|---|---|
| iOS Safari 17+ | Primary target. Camera + real GPS. |
| Chrome Android | Primary target. Camera + real GPS + install prompt. |
| Chrome Desktop | Dev/DevTools. Camera → file picker fallback. |
| Firefox Desktop | IndexedDB + geolocation; `capture` attr ignored (expected). |

**Setup for device testing:** run `npm run dev -- --host` behind an HTTPS tunnel
(geolocation + camera require a secure context). `localhost` counts as secure for
desktop. Use DevTools → Application to inspect IndexedDB / service worker / storage.

**Reset between runs:** DevTools → Application → Storage → *Clear site data* (wipes
IndexedDB `parking-memo-db`, cache, and service worker).

---

## 1. Location Capture (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 1.1 | Happy path | Tap **Capture Location** → grant permission | Spinner "Locating…" then coords `lat, lng` (5 dp) + `±N m` accuracy shown in green box |
| 1.2 | Permission denied | Tap capture → **deny** permission | Red error: "Location permission denied…"; no coords; button re-enabled |
| 1.3 | Update location | Capture once, move, tap **Update Location** | Button label becomes "Update Location"; coords refresh to new values |
| 1.4 | Timeout | Simulate no signal (DevTools sensors → "unavailable") | Red error "…timed out" or "…unavailable" after ~10s |
| 1.5 | Unsupported | Browser without geolocation | Button disabled; "Geolocation isn't available…" message |
| 1.6 | Loading lock | Tap capture, tap again immediately | Button disabled while `loading`; no double request |
| 1.7 | Accuracy rounding | Capture with fractional accuracy | Displayed as whole meters (`Math.round`) |

**Verify in code:** `enableHighAccuracy: true, timeout: 10000, maximumAge: 0`
([geolocation.ts](src/lib/geolocation.ts)); error codes 1/2/3 mapped
([geolocation.ts](src/lib/geolocation.ts)).

---

## 2. Photo Capture (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 2.1 | Camera (mobile) | Tap photo zone on phone | Native camera opens (`capture="environment"` → rear cam) |
| 2.2 | File picker (desktop) | Tap photo zone on desktop | OS file picker opens; `capture` ignored |
| 2.3 | Preview | Select/take a photo | "Processing…" spinner, then image preview with **Change** button |
| 2.4 | Change photo | Tap **Change** on preview | Picker reopens; new image replaces old; old object URL revoked |
| 2.5 | Re-select same file | Pick file, then pick the *same* file again | `onchange` still fires (input value reset to `''`) |
| 2.6 | Compression | Select a large (e.g. 4000px, 4MB) photo | Stored Blob is JPEG, ≤1920px long edge, typically <400KB |
| 2.7 | Aspect ratio | Select portrait + landscape images | Aspect preserved; long edge clamped to 1920 |
| 2.8 | Small image | Select image <1920px | Not upscaled; re-encoded as JPEG |
| 2.9 | Bad file | Select a non-image / corrupt file | Red error "Could not load/process image"; no crash |
| 2.10 | Memory cleanup | Take photo, navigate away | Preview object URL revoked on destroy (no leak) |

**Verify in code:** `MAX_EDGE=1920`, `JPEG_QUALITY=0.82`
([imageUtils.ts](src/lib/imageUtils.ts)); URL revoke on `onDestroy`
([ImageCapture.svelte](src/components/capture/ImageCapture.svelte)).

---

## 3. Label Fields (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 3.1 | Level entry | Type `B2` | Value bound; shows in saved memo |
| 3.2 | Section entry | Type `A-12` | Value bound |
| 3.3 | Note entry | Type a note | Optional; saved when present |
| 3.4 | Level maxlength | Type >8 chars | Truncated at 8 |
| 3.5 | Section maxlength | Type >10 chars | Truncated at 10 |
| 3.6 | Note maxlength | Type >140 chars | Truncated at 140 |
| 3.7 | No iOS zoom | Focus a field on iPhone | Page does **not** zoom (inputs are 16px) |
| 3.8 | Whitespace trim | Enter `"  B2  "` | Saved value trimmed to `B2` |

**Verify in code:** `maxlength` attrs ([LabelFields.svelte](src/components/capture/LabelFields.svelte));
`.trim()` on save ([CaptureScreen.svelte](src/components/capture/CaptureScreen.svelte)).

---

## 4. Save Memo (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 4.1 | Full save | Location + photo + level + section → **Save Memo** | Green toast "Parking spot saved!"; redirect to History; new card at top |
| 4.2 | Save disabled (empty) | Fresh screen, nothing entered | Save button disabled |
| 4.3 | Minimal save (label only) | Enter only Level `B2` → Save | Enabled; saves with `location: null`, `imageBlob: null` |
| 4.4 | Minimal save (photo only) | Only take a photo → Save | Enabled; saves |
| 4.5 | Minimal save (location only) | Only capture location → Save | Enabled; saves |
| 4.6 | Save lock | Tap Save twice fast | Only one memo created (`saving` guard) |
| 4.7 | Unique id / timestamp | Save two memos | Distinct `id` (UUID) and `createdAt`; newest first |
| 4.8 | Persist across reload | Save, reload the page | Memo still present (IndexedDB) |
| 4.9 | mimeType | Save with photo vs without | `imageMimeType` = `'image/jpeg'` with photo, `''` without |

**Verify in code:** `canSave` derived rule
([CaptureScreen.svelte](src/components/capture/CaptureScreen.svelte)); `crypto.randomUUID()`.

---

## 5. History List (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 5.1 | Empty state | No memos saved | Car illustration + "No parking spots yet" + **New Memo** button |
| 5.2 | Empty → capture | Tap **New Memo** in empty state | Navigates to Capture |
| 5.3 | Count | Save 3 memos | Header shows "3 saved spots"; singular "1 saved spot" for one |
| 5.4 | Order | Save several over time | Newest first (reverse `by-date`) |
| 5.5 | Card content | View a card | Thumbnail, Level/Section badges, formatted date, `±N m` if located |
| 5.6 | No-label card | Save with no level/section | Card shows "No label" |
| 5.7 | No-photo card | Save without photo | Thumbnail shows placeholder (ImageOff icon) |
| 5.8 | Thumbnails cleanup | Scroll list, navigate away | Thumbnail object URLs revoked (no leak) |

**Verify in code:** `getAllMemos` reverses `by-date` ([db.ts](src/lib/db.ts));
empty/list branches ([HistoryScreen.svelte](src/components/history/HistoryScreen.svelte)).

---

## 6. Search / Filter (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 6.1 | By level | Type `B2` in search | Only memos with matching level shown |
| 6.2 | By section | Type `A-12` | Matches section |
| 6.3 | By note | Type a note word | Matches note |
| 6.4 | Case-insensitive | Type `b2` (lowercase) | Matches `B2` |
| 6.5 | No match | Type gibberish | "No memos match "…"" message |
| 6.6 | Clear search | Delete query | Full list returns |
| 6.7 | Search hidden when empty | 0 memos | Search bar not rendered |

**Verify in code:** `filtered` derived, lowercased `.includes`
([HistoryScreen.svelte](src/components/history/HistoryScreen.svelte)).

---

## 7. Memo Detail (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 7.1 | Open detail | Tap a card body | Detail screen: full image, badges, date, coords, Open-in-Maps, Delete |
| 7.2 | Back | Tap **Back** | Returns to History |
| 7.3 | No image | Open a no-photo memo | ImageOff placeholder, no broken img |
| 7.4 | Note shown | Open memo with note | Note card visible |
| 7.5 | No location | Open memo without coords | No coords/Maps button; no crash |
| 7.6 | Loading state | Open detail (slow IDB) | "Loading…" until fetched |
| 7.7 | Missing memo | Navigate to `#/detail/bad-id` | "This memo no longer exists." |
| 7.8 | Image cleanup | Open detail, go back | Image object URL revoked |

**Verify in code:** loading (`undefined`) vs not-found (`null`) states
([MemoDetailScreen.svelte](src/components/detail/MemoDetailScreen.svelte)).

---

## 8. Open in Maps (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 8.1 | iOS link | On iPhone, tap **Open in Maps** | Opens `maps.apple.com/?ll=lat,lng` |
| 8.2 | Non-iOS link | On Android/desktop | Opens `google.com/maps?q=lat,lng` |
| 8.3 | New tab | Tap link | Opens in new tab (`target=_blank`, `noopener`) |
| 8.4 | Coords fallback | Offline | Plain coords still shown as text |
| 8.5 | iPadOS detection | On iPad (reports as Mac) | Detected as iOS via `maxTouchPoints` |

**Verify in code:** `mapsUrl` + `isIOS` ([platform.ts](src/lib/platform.ts)).

---

## 9. Delete (P0)

| # | Case | Steps | Expected |
|---|---|---|---|
| 9.1 | Delete from list | Tap trash on a card → **Delete** | Confirm modal → card removed → "Memo deleted" toast |
| 9.2 | Delete from detail | Detail → **Delete Memo** → confirm | Removed; redirect to History |
| 9.3 | Cancel delete | Open modal → **Cancel** | Modal closes; memo kept |
| 9.4 | Backdrop dismiss | Open modal → tap outside card | Modal closes; memo kept |
| 9.5 | Escape key | Open modal → press Esc | Modal closes (desktop) |
| 9.6 | Persist delete | Delete, reload page | Memo stays gone (IndexedDB) |
| 9.7 | Delete last memo | Delete the only memo | Empty state reappears |

**Verify in code:** `deleteMemo` → IDB delete + refresh ([memos.ts](src/lib/stores/memos.ts));
modal handlers ([DeleteConfirmModal.svelte](src/components/history/DeleteConfirmModal.svelte)).

---

## 10. Navigation / Routing (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 10.1 | Bottom nav | Tap New / History | Switches screens; active tab highlighted |
| 10.2 | Detail highlights History | On a detail screen | History tab shown active |
| 10.3 | Deep link | Load `#/history` directly | History renders |
| 10.4 | Detail deep link | Load `#/detail/<id>` | That memo's detail renders |
| 10.5 | Default route | Load `/` or bad hash | Capture screen renders |
| 10.6 | Browser back | Nav around, press back | Hash history works |
| 10.7 | Re-nav same route | Tap active tab again | No error; view stable |

**Verify in code:** `parseHash`, `navigate`, `hashchange` listener
([router.ts](src/lib/stores/router.ts)).

---

## 11. PWA / Install / Offline (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 11.1 | Manifest | `npm run build && npm run preview` → DevTools → Application → Manifest | Name "Spot Memo", theme `#FFD166`, 192/512 icons, standalone, portrait |
| 11.2 | Service worker | Application → Service Workers | SW registered + activated |
| 11.3 | Lighthouse PWA | DevTools → Lighthouse → PWA | All checks pass |
| 11.4 | Install prompt (Android/Chrome) | Visit installable site | **Install** button appears in bottom nav |
| 11.5 | Install action | Tap **Install** → accept | App installs to home screen; button disappears |
| 11.6 | iOS install | On iPhone | No Install button (use Share → Add to Home Screen) |
| 11.7 | Offline reload | Load app → DevTools Offline → reload | App still loads from SW cache |
| 11.8 | Offline data | Offline → open History | Existing memos visible (IndexedDB local) |
| 11.9 | Offline capture | Offline → capture + photo + save | Works fully offline |
| 11.10 | Standalone display | Launch from home screen | No browser chrome; safe-area respected (notch/home bar) |
| 11.11 | Fonts cached | Offline after first load | Nunito still renders (CacheFirst) |

**Verify in code:** VitePWA manifest + workbox runtimeCaching
([vite.config.ts](vite.config.ts)); `registerSW` ([main.ts](src/main.ts)).

---

## 12. Storage / Data Integrity (P1)

| # | Case | Steps | Expected |
|---|---|---|---|
| 12.1 | Blob storage | Save photo → Application → IndexedDB → `parking-memo-db` → `memos` | Entry has a Blob value (not base64 string) |
| 12.2 | Index | Inspect store | `by-date` index on `createdAt` exists |
| 12.3 | Volume | Save ~10 full-res photos | Application → Storage usage < ~50MB |
| 12.4 | Schema fields | Inspect a record | `id, createdAt, location, imageBlob, imageMimeType, level, section, note` |
| 12.5 | Fresh DB upgrade | Clear data → reload → save | DB v1 created, store + index built without error |

**Verify in code:** `openDB` v1 upgrade ([db.ts](src/lib/db.ts)); `ParkingMemo` shape
([types.ts](src/lib/types.ts)).

---

## 13. Visual / Responsive / 3D Style (P2)

| # | Case | Steps | Expected |
|---|---|---|---|
| 13.1 | Mobile width | 375px viewport (DevTools) | No horizontal scroll; content within `max-w-md` |
| 13.2 | 3D cards | Any screen | Cards have ink border + `4px 4px 0` hard shadow |
| 13.3 | Button press | Press/hold a button | Shifts `translate(2px,2px)`, shadow shrinks |
| 13.4 | Badges | History/detail | Yellow/blue pill badges with hard shadow |
| 13.5 | Background | Any screen | Warm off-white with dot-grid pattern |
| 13.6 | Illustrations | Empty history + capture header | Cartoon car + P-sign SVG render with drop shadow |
| 13.7 | Toast animation | Trigger a toast | Flies in from top, auto-dismisses ~2.5s |
| 13.8 | Font | Any screen | Nunito loaded (rounded letterforms) |
| 13.9 | Safe area | iPhone with notch/home bar | Bottom nav padded above home indicator |

---

## 14. Automated / Build Gates (run every change)

| # | Command | Expected |
|---|---|---|
| 14.1 | `npm run check` | svelte-check: **0 errors, 0 warnings** |
| 14.2 | `npm run build` | Build succeeds; `dist/sw.js` + `manifest.webmanifest` generated |
| 14.3 | `npm run preview` | App serves; headless render shows mounted UI |

---

## Regression Checklist (smoke, ~5 min)

1. Capture location → grant → coords show
2. Take/select photo → preview
3. Enter `B2` / `A-12` → **Save** → toast → History
4. Card appears with thumbnail + badges + date
5. Open detail → **Open in Maps** works → **Back**
6. Delete via confirm → toast → gone
7. Reload page → data persists
8. Offline reload → app still loads

---

## Automated E2E Coverage (Playwright)

A Playwright suite (`e2e/`, run via `npm run test:e2e`) automates the core
UI/UX flows in **WebKit** at an **iPhone viewport** — the closest engine to the
iOS Safari target. 32 specs across 5 files:

| File | Covers (plan sections) |
|---|---|
| `capture.spec.ts` | Capture cards, save-disabled rule, geolocation, photo preview, maxlength (§1–4) |
| `save-and-history.spec.ts` | Full/minimal save, persistence, order, count, no-label (§4–5) |
| `empty-and-search.spec.ts` | Empty state + CTA, search by level/section/note, no-match, clear (§5–6) |
| `detail-and-delete.spec.ts` | Detail view, Maps link, back, not-found, delete/cancel/persist (§7–9) |
| `nav-and-ui.spec.ts` | Nav, deep links, back, no h-scroll, 3D shadow, toast dismiss (§10, §13) |

**Bugs this suite caught and fixed** (both iOS-Safari-only, invisible on Chrome):

1. **Blob in IndexedDB** — WebKit aborts the transaction. Fixed by storing the
   photo as `ArrayBuffer` and rebuilding a Blob/URL on read
   ([types.ts](src/lib/types.ts) `imageObjectUrl`).
2. **Reactive proxy `DataCloneError`** — passing a Svelte 5 `$state` object
   (the captured `location`) to IndexedDB threw *"object can not be cloned"*.
   Fixed with `$state.snapshot()` before persisting
   ([CaptureScreen.svelte](src/components/capture/CaptureScreen.svelte)).

## Known Limitations / Not Covered

- No unit tests yet. Candidate coverage: `imageUtils.resizeImage`, `db` CRUD,
  `router.parseHash`, `platform.isIOS`.
- Real camera + real GPS hardware can't run in CI (Playwright mocks position and
  uploads a fixture image instead).
- PWA install prompt / offline SW behavior (§11) remains manual — service worker
  is disabled in `dev`; test against `npm run preview`.
- App icons are generated from SVG via `qlmanage`/`sips` — placeholder quality.
