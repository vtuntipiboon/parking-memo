export interface GeoLocation {
  lat: number
  lng: number
  accuracy: number // metres
}

export interface ParkingMemo {
  id: string // crypto.randomUUID()
  createdAt: number // Date.now()
  location: GeoLocation | null
  // Stored as ArrayBuffer (not Blob): iOS Safari / WebKit aborts IndexedDB
  // transactions when a Blob is put into a store, so we persist bytes and
  // rebuild a Blob/object URL on read.
  imageData: ArrayBuffer | null
  imageMimeType: string // 'image/jpeg'
  level: string // e.g. "B2"
  section: string // e.g. "A-12"
  note: string // optional freeform
}

/** Build an object URL for a memo's image, or null when there is none. */
export function imageObjectUrl(memo: ParkingMemo): string | null {
  if (!memo.imageData) return null
  const blob = new Blob([memo.imageData], {
    type: memo.imageMimeType || 'image/jpeg',
  })
  return URL.createObjectURL(blob)
}
