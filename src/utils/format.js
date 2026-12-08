// Small formatting helpers shared by components.

/** "Raleigh, North Carolina, United States of America" (skips empty parts). */
export function formatPlace(location) {
  if (!location) return ''
  return [location.name, location.region, location.country].filter(Boolean).join(', ')
}

/** Rounds a number to a whole degree, e.g. 71.6 -> "72°F". */
export function formatTemp(value) {
  return `${Math.round(value)}°F`
}

/** "2026-12-07 13:00" -> "1 PM". Splits the string so no time zone shift can occur. */
export function formatHour(timeString) {
  const hour = Number(timeString.split(' ')[1].split(':')[0])
  const suffix = hour >= 12 ? 'PM' : 'AM'
  return `${hour % 12 === 0 ? 12 : hour % 12} ${suffix}`
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * "2026-11-25" -> "Wed, Nov 25". Built from the year, month and day parts, which
 * avoids the time zone shift that new Date("2026-11-25") can cause.
 */
export function formatDay(dateString) {
  const [y, m, d] = dateString.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(y, m - 1, d).getDay()]
  return `${weekday}, ${MONTHS[m - 1]} ${d}`
}

/** Prefixes the weather icon URL (the API returns it without a protocol). */
export function iconUrl(path) {
  if (!path) return ''
  return path.startsWith('//') ? `https:${path}` : path
}
