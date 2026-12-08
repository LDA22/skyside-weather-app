import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { fetchForecast } from '../services/weatherService.js'
import { loadLocations, saveLocations } from '../services/storageService.js'
import { backgroundForCode } from '../utils/conditionMap.js'
import { formatPlace } from '../utils/format.js'

const CACHE_MS = 10 * 60 * 1000

export const useWeatherStore = defineStore('weather', () => {
  // ----- state -----
  const query = ref('')
  const location = ref(null)
  const current = ref(null)
  const forecastDays = ref([])
  const savedLocations = ref([]) // [{ label, query }]
  const status = ref('idle') // idle | loading | success | error
  const errorMessage = ref('')

  // 10-minute cache keyed by lowercase query, so repeat searches make no request.
  const cache = new Map()
  let latestRequest = 0

  // ----- getters -----
  const today = computed(() => forecastDays.value[0] ?? null)
  const hourlyToday = computed(() => today.value?.hours ?? [])
  const backgroundKey = computed(() => (current.value ? backgroundForCode(current.value.code) : null))
  const placeLabel = computed(() => formatPlace(location.value))
  const isSaved = computed(
    () => !!location.value && savedLocations.value.some((s) => s.label === placeLabel.value)
  )

  // ----- actions -----
  function apply(data) {
    location.value = data.location
    current.value = data.current
    forecastDays.value = data.forecastDays
  }

  async function loadWeather(text) {
    const trimmed = String(text ?? '').trim()
    if (!trimmed) return
    query.value = trimmed

    const key = trimmed.toLowerCase()
    const hit = cache.get(key)
    if (hit && Date.now() - hit.fetchedAt < CACHE_MS) {
      apply(hit.data)
      status.value = 'success'
      return
    }

    const requestId = ++latestRequest
    status.value = 'loading'
    errorMessage.value = ''
    try {
      const data = await fetchForecast(trimmed)
      if (requestId !== latestRequest) return // a newer search replaced this one
      cache.set(key, { data, fetchedAt: Date.now() })
      apply(data)
      status.value = 'success'
    } catch (err) {
      if (requestId !== latestRequest) return
      errorMessage.value = err.userMessage || 'Something went wrong. Please try again.'
      status.value = 'error'
    }
  }

  function saveCurrent() {
    if (!location.value || isSaved.value) return
    savedLocations.value = [
      ...savedLocations.value,
      { label: placeLabel.value, query: location.value.query }
    ]
    saveLocations(savedLocations.value)
  }

  function selectLocation(label) {
    const item = savedLocations.value.find((s) => s.label === label)
    return item ? loadWeather(item.query) : Promise.resolve()
  }

  function removeLocation(label) {
    savedLocations.value = savedLocations.value.filter((s) => s.label !== label)
    saveLocations(savedLocations.value)
  }

  function init() {
    savedLocations.value = loadLocations()
    if (savedLocations.value.length > 0) loadWeather(savedLocations.value[0].query)
  }

  return {
    query, location, current, forecastDays, savedLocations, status, errorMessage,
    today, hourlyToday, backgroundKey, placeLabel, isSaved,
    loadWeather, saveCurrent, selectLocation, removeLocation, init
  }
})
