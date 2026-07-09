export function isIOS(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  // iPadOS 13+ reports as Mac; detect via touch points.
  const iPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1
  return /iPad|iPhone|iPod/.test(ua) || iPadOS
}

/** URL that opens the native maps app at the given coordinates. */
export function mapsUrl(lat: number, lng: number): string {
  return isIOS()
    ? `https://maps.apple.com/?ll=${lat},${lng}&q=Parking`
    : `https://www.google.com/maps?q=${lat},${lng}`
}
