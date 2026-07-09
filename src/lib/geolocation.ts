import type { GeoLocation } from './types'

const ERROR_MESSAGES: Record<number, string> = {
  1: 'Location permission denied. Enable it in your browser settings.',
  2: 'Location unavailable. Try again in an open area.',
  3: 'Location request timed out. Try again.',
}

export function isGeolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator
}

export function captureLocation(): Promise<GeoLocation> {
  return new Promise((resolve, reject) => {
    if (!isGeolocationSupported()) {
      reject(new Error('Geolocation is not supported on this device.'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        }),
      (err) =>
        reject(new Error(ERROR_MESSAGES[err.code] ?? 'Could not get location.')),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    )
  })
}
