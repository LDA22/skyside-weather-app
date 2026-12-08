// All communication with the Weather API lives here, so no component calls the API directly.
import { makeRawForecast } from './sampleData.js'

const BASE_URL = 'https://api.weatherapi.com/v1'

/** An error whose userMessage is safe to show on screen. */
export class WeatherError extends Error {
  constructor(userMessage, kind = 'unknown') {
    super(userMessage)
    this.userMessage = userMessage
    this.kind = kind
  }
}

function getKey() {
  return import.meta.env.VITE_WEATHER_API_KEY || ''
}

function useSample() {
  return import.meta.env.VITE_USE_SAMPLE === 'true'
}

/** Turns a failed response into a WeatherError with a friendly message. */
async function toError(response) {
  let apiCode = null
  try {
    const body = await response.json()
    apiCode = body?.error?.code ?? null
  } catch {
    // body was not JSON; fall back to the HTTP status
  }
  if (response.status === 400 && (apiCode === 1006 || apiCode === null || apiCode === 1003)) {
    return new WeatherError("We couldn't find that location. Try a city or ZIP code.", 'not-found')
  }
  if (apiCode === 2007 || response.status === 429) {
    return new WeatherError('Weather service limit reached. Try again later.', 'quota')
  }
  if (response.status === 401 || response.status === 403) {
    return new WeatherError('Weather service is not configured correctly.', 'config')
  }
  return new WeatherError('Something went wrong getting the weather. Please try again.', 'unknown')
}

/** Keeps only the fields the UI uses, under the names the store expects. */
export function normalize(raw) {
  const { location, current, forecast } = raw
  return {
    location: {
      name: location.name,
      region: location.region,
      country: location.country,
      localtime: location.localtime,
      query: `${location.lat},${location.lon}`
    },
    current: {
      temp: current.temp_f,
      text: current.condition.text,
      icon: current.condition.icon,
      code: current.condition.code,
      isDay: current.is_day === 1
    },
    forecastDays: forecast.forecastday.map((fd) => ({
      date: fd.date,
      high: fd.day.maxtemp_f,
      low: fd.day.mintemp_f,
      text: fd.day.condition.text,
      icon: fd.day.condition.icon,
      rain: fd.day.totalprecip_in,
      hours: fd.hour.map((h) => ({
        time: h.time,
        temp: h.temp_f,
        rain: h.precip_in,
        chance: h.chance_of_rain
      }))
    }))
  }
}

/** Fetches current conditions plus a 3 day forecast (with hourly data) for one place. */
export async function fetchForecast(query) {
  if (useSample()) {
    const q = String(query).toLowerCase()
    const rainy = q.includes('rain') || q.includes('seattle')
    const snowy = q.includes('snow') || q.includes('boston')
    const cloudy = q.includes('cloud') || q.includes('london')
    return normalize(
      makeRawForecast({
        name: String(query).split(',')[0].trim() || 'Sample City',
        code: rainy ? 1183 : snowy ? 1210 : cloudy ? 1006 : 1000,
        text: rainy ? 'Light rain' : snowy ? 'Light snow' : cloudy ? 'Cloudy' : 'Sunny',
        rainy
      })
    )
  }

  const key = getKey()
  if (!key) {
    throw new WeatherError('Weather service is not configured correctly.', 'config')
  }

  const url =
    `${BASE_URL}/forecast.json?key=${encodeURIComponent(key)}` +
    `&q=${encodeURIComponent(query)}&days=3&aqi=no&alerts=no`

  let response
  try {
    response = await fetch(url)
  } catch {
    throw new WeatherError("Can't reach the weather service. Check your connection.", 'network')
  }
  if (!response.ok) throw await toError(response)
  return normalize(await response.json())
}

/** Optional autocomplete suggestions for the search bar. Never throws. */
export async function searchLocations(text) {
  const key = getKey()
  if (useSample() || !key || text.trim().length < 3) return []
  try {
    const response = await fetch(
      `${BASE_URL}/search.json?key=${encodeURIComponent(key)}&q=${encodeURIComponent(text)}`
    )
    if (!response.ok) return []
    const data = await response.json()
    return data.map((item) => item.name)
  } catch {
    return []
  }
}
