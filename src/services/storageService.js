// Saves the list of locations in the browser's localStorage.
// Every call is wrapped in try/catch so blocked or corrupt storage never crashes the app.

export const STORAGE_KEY = 'weatherapp.locations'

/** Returns an array of { label, query }. Invalid data gives an empty list. */
export function loadLocations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item) => item && typeof item.label === 'string' && typeof item.query === 'string'
    )
  } catch {
    return []
  }
}

export function saveLocations(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  } catch {
    // Storage may be full or blocked; the in-memory list still works for this visit.
  }
}
