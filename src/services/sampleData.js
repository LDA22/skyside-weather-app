// Builds a response shaped like the Weather API's /forecast.json (days=3).
// Used for local development with VITE_USE_SAMPLE=true and for automated tests.
// It is never used on the deployed site unless that variable is set at build time.

function pad(n) {
  return String(n).padStart(2, '0')
}

export function makeRawForecast({
  name = 'Raleigh',
  region = 'North Carolina',
  country = 'United States of America',
  code = 1000,
  text = 'Sunny',
  rainy = false
} = {}) {
  const base = new Date(2026, 11, 7) // 7 December 2026
  const forecastday = [0, 1, 2].map((offset) => {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offset)
    const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const hour = Array.from({ length: 24 }, (_, h) => {
      const temp = 45 + 14 * Math.sin(((h - 9) / 24) * 2 * Math.PI)
      const rainAmount = rainy && h >= 10 && h <= 17 ? 0.04 + 0.02 * (h - 10) : 0
      return {
        time: `${date} ${pad(h)}:00`,
        temp_f: Math.round(temp * 10) / 10,
        precip_in: Math.round(rainAmount * 100) / 100,
        chance_of_rain: rainy ? 70 : 5
      }
    })
    return {
      date,
      day: {
        maxtemp_f: 58 + offset,
        mintemp_f: 38 + offset,
        totalprecip_in: rainy ? 0.5 : 0,
        condition: {
          text: offset === 0 ? text : 'Partly cloudy',
          icon: '//cdn.weatherapi.com/weather/64x64/day/116.png',
          code: offset === 0 ? code : 1003
        }
      },
      hour
    }
  })

  return {
    location: {
      name,
      region,
      country,
      lat: 35.77,
      lon: -78.64,
      localtime: '2026-12-07 14:30'
    },
    current: {
      temp_f: 57.2,
      is_day: 1,
      condition: {
        text,
        icon: '//cdn.weatherapi.com/weather/64x64/day/113.png',
        code
      }
    },
    forecast: { forecastday }
  }
}
