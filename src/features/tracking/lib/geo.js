/** Distance + ETA helpers for live delivery tracking. */

const R = 6371000

export function distanceMeters(a, b) {
  if (!a || !b) return null
  const lat1 = Number(a.lat)
  const lng1 = Number(a.lng)
  const lat2 = Number(b.lat)
  const lng2 = Number(b.lng)
  if (![lat1, lng1, lat2, lng2].every(Number.isFinite)) return null
  const toRad = (d) => (d * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return Math.round(2 * R * Math.asin(Math.sqrt(h)))
}

/** Rough city ETA: 22 km/h average on a motorbike + 3 minutes to park & hand over. */
export function etaMinutes(meters) {
  if (meters == null) return null
  return Math.max(2, Math.round((meters / 1000 / 22) * 60 + 3))
}

export function kmLabel(meters) {
  if (meters == null) return ''
  if (meters < 950) return `${Math.round(meters / 10) * 10} متر`
  return `${(meters / 1000).toFixed(1)} كم`
}

export const TOKYO_CENTER = { lat: 28.1099, lng: 30.7503 }
