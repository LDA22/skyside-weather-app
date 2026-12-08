import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { Chart } from 'vue-chartjs'

import { makeRawForecast } from '../src/services/sampleData.js'
import { fetchForecast, normalize } from '../src/services/weatherService.js'
import { loadLocations, saveLocations, STORAGE_KEY } from '../src/services/storageService.js'
import { backgroundForCode } from '../src/utils/conditionMap.js'
import { formatDay, formatHour, formatPlace } from '../src/utils/format.js'
import { useWeatherStore } from '../src/stores/weatherStore.js'
import SearchBar from '../src/components/SearchBar.vue'
import CurrentWeatherCard from '../src/components/CurrentWeatherCard.vue'
import SavedLocations from '../src/components/SavedLocations.vue'
import HourlyChart from '../src/components/HourlyChart.vue'
import ForecastTable from '../src/components/ForecastTable.vue'

// jsdom has no canvas, so the chart component is replaced by a stub that keeps its props.
vi.mock('vue-chartjs', async () => {
  const { h } = await import('vue')
  return {
    Chart: {
      name: 'Chart',
      props: ['type', 'data', 'options'],
      render: () => h('canvas')
    }
  }
})

function jsonResponse(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body }
}

beforeEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  vi.stubEnv('VITE_WEATHER_API_KEY', 'test-key')
  vi.stubEnv('VITE_USE_SAMPLE', 'false')
  setActivePinia(createPinia())
})

describe('T1 API fetch', () => {
  it('encodes the query, requests 3 days and returns normalized data', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse(makeRawForecast()))
    const data = await fetchForecast('New York, NY')
    const url = spy.mock.calls[0][0]
    expect(url).toContain('q=New%20York%2C%20NY')
    expect(url).toContain('days=3')
    expect(url).toContain('key=test-key')
    expect(data.forecastDays).toHaveLength(3)
    expect(data.forecastDays[0].hours).toHaveLength(24)
  })
})

describe('T2 API errors', () => {
  it('maps HTTP 400 to a not-found message', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(jsonResponse({ error: { code: 1006 } }, 400))
    await expect(fetchForecast('zzzz')).rejects.toMatchObject({ kind: 'not-found' })
  })
  it('maps a rejected fetch to a network message', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('offline'))
    await expect(fetchForecast('Raleigh')).rejects.toMatchObject({ kind: 'network' })
  })
  it('reports a missing key as a configuration problem', async () => {
    vi.stubEnv('VITE_WEATHER_API_KEY', '')
    await expect(fetchForecast('Raleigh')).rejects.toMatchObject({ kind: 'config' })
  })
})

describe('T3 mapping', () => {
  it('copies the right API fields', () => {
    const raw = makeRawForecast()
    const n = normalize(raw)
    expect(n.current.temp).toBe(raw.current.temp_f)
    expect(n.current.code).toBe(raw.current.condition.code)
    expect(n.forecastDays[0].high).toBe(raw.forecast.forecastday[0].day.maxtemp_f)
    expect(n.forecastDays[0].low).toBe(raw.forecast.forecastday[0].day.mintemp_f)
    expect(n.forecastDays[0].hours[5].rain).toBe(raw.forecast.forecastday[0].hour[5].precip_in)
    expect(n.location.country).toBe('United States of America')
  })
})

describe('T4 caching', () => {
  it('reuses a result for 10 minutes', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => jsonResponse(makeRawForecast()))
    vi.useFakeTimers()
    const store = useWeatherStore()
    await store.loadWeather('Raleigh')
    await store.loadWeather('raleigh')
    expect(spy).toHaveBeenCalledTimes(1)
    vi.setSystemTime(Date.now() + 11 * 60 * 1000)
    await store.loadWeather('Raleigh')
    expect(spy).toHaveBeenCalledTimes(2)
    vi.useRealTimers()
  })
})

describe('T5 backgrounds', () => {
  it('maps condition codes to categories', () => {
    expect(backgroundForCode(1000)).toBe('sunny')
    expect(backgroundForCode(1006)).toBe('cloudy')
    expect(backgroundForCode(1183)).toBe('rainy')
    expect(backgroundForCode(1210)).toBe('snowy')
    expect(backgroundForCode(9999)).toBe('cloudy')
  })
})

describe('T6 search', () => {
  it('ignores empty text and emits trimmed text', async () => {
    const wrapper = mount(SearchBar)
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')).toBeUndefined()
    await wrapper.find('input').setValue('   ')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')).toBeUndefined()
    await wrapper.find('input').setValue('  Raleigh  ')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('search')).toEqual([['Raleigh']])
  })
})

describe('T7 current card', () => {
  it('shows city, state, country, temperature, condition, high and low', () => {
    const n = normalize(makeRawForecast())
    const wrapper = mount(CurrentWeatherCard, {
      props: { location: n.location, current: n.current, today: n.forecastDays[0] }
    })
    const text = wrapper.text()
    expect(text).toContain('Raleigh, North Carolina, United States of America')
    expect(text).toContain('57°F')
    expect(text).toContain('Sunny')
    expect(text).toContain('High 58°F')
    expect(text).toContain('Low 38°F')
  })
})

describe('T8 saved list', () => {
  it('saves once, selects and removes', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async () => jsonResponse(makeRawForecast()))
    const store = useWeatherStore()
    await store.loadWeather('Raleigh')
    store.saveCurrent()
    store.saveCurrent()
    expect(store.savedLocations).toHaveLength(1)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(1)

    const label = store.savedLocations[0].label
    await store.selectLocation(label)
    expect(store.status).toBe('success')

    store.removeLocation(label)
    expect(store.savedLocations).toHaveLength(0)
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toHaveLength(0)
  })

  it('SavedLocations emits select and remove', async () => {
    const wrapper = mount(SavedLocations, { props: { locations: [{ label: 'Raleigh, NC', query: '1,2' }] } })
    await wrapper.find('.name').trigger('click')
    await wrapper.find('.remove').trigger('click')
    expect(wrapper.emitted('select')).toEqual([['Raleigh, NC']])
    expect(wrapper.emitted('remove')).toEqual([['Raleigh, NC']])
    expect(wrapper.find('.remove').attributes('aria-label')).toBe('Remove Raleigh, NC')
  })
})

describe('T9 persistence', () => {
  it('survives invalid stored data', () => {
    localStorage.setItem(STORAGE_KEY, '{not json')
    expect(loadLocations()).toEqual([])
    localStorage.setItem(STORAGE_KEY, JSON.stringify([{ nope: 1 }]))
    expect(loadLocations()).toEqual([])
    saveLocations([{ label: 'A', query: 'a' }])
    expect(loadLocations()).toEqual([{ label: 'A', query: 'a' }])
  })
})

describe('T10 hourly chart', () => {
  it('shows an empty state with no data and a chart with data', () => {
    const empty = mount(HourlyChart, { props: { hours: [] } })
    expect(empty.text()).toContain('Search for a location')
    const hours = normalize(makeRawForecast({ rainy: true })).forecastDays[0].hours
    const wrapper = mount(HourlyChart, {
      props: { hours },
      global: { stubs: { Chart: true } }
    })
    const chart = wrapper.findComponent(Chart)
    const data = chart.props('data')
    expect(data.labels).toHaveLength(24)
    expect(data.datasets[0]).toMatchObject({ type: 'line', yAxisID: 'yTemp' })
    expect(data.datasets[1]).toMatchObject({ type: 'bar', yAxisID: 'yRain' })
    expect(Math.max(...data.datasets[1].data)).toBeGreaterThan(0)
  })
})

describe('T11 3 day table', () => {
  it('renders 3 rows, the first labelled Today', () => {
    const days = normalize(makeRawForecast()).forecastDays
    const wrapper = mount(ForecastTable, { props: { days } })
    const rows = wrapper.findAll('tbody tr')
    expect(rows).toHaveLength(3)
    expect(rows[0].text()).toContain('Today')
    expect(rows[0].text()).toContain('58°F')
    expect(rows[0].text()).toContain('38°F')
    expect(rows[1].text()).toContain('Tue, Dec 8')
  })
})

describe('T12 routing', () => {
  it('switches views without extra requests', async () => {
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation(async () => jsonResponse(makeRawForecast()))
    const { default: App } = await import('../src/App.vue')
    const { default: CurrentView } = await import('../src/views/CurrentView.vue')
    const { default: HourlyView } = await import('../src/views/HourlyView.vue')
    const { default: ForecastView } = await import('../src/views/ForecastView.vue')
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', component: CurrentView },
        { path: '/hourly', component: HourlyView },
        { path: '/forecast', component: ForecastView }
      ]
    })
    router.push('/')
    await router.isReady()
    const wrapper = mount(App, {
      global: { plugins: [router], stubs: { Chart: true } }
    })
    await wrapper.find('input').setValue('Raleigh')
    await wrapper.find('form').trigger('submit')
    await flushPromises()
    expect(spy).toHaveBeenCalledTimes(1)
    expect(wrapper.text()).toContain('Raleigh, North Carolina, United States of America')

    await router.push('/hourly')
    await flushPromises()
    expect(wrapper.text()).toContain("Today's hourly forecast")
    await router.push('/forecast')
    await flushPromises()
    expect(wrapper.text()).toContain('3 Day Forecast')
    expect(wrapper.findAll('tbody tr')).toHaveLength(3)
    expect(spy).toHaveBeenCalledTimes(1)
  })
})

describe('formatting helpers', () => {
  it('formats hours, days and places', () => {
    expect(formatHour('2026-12-07 00:00')).toBe('12 AM')
    expect(formatHour('2026-12-07 13:00')).toBe('1 PM')
    expect(formatDay('2026-11-25')).toBe('Wed, Nov 25')
    expect(formatPlace({ name: 'Paris', region: '', country: 'France' })).toBe('Paris, France')
  })
})
