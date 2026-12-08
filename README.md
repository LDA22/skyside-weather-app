# SkySide Weather

A weather app built with Vue.js 3 and the [Weather API](https://www.weatherapi.com/). Search for any city or ZIP code and see the current conditions, an hourly temperature and rainfall chart, and a 3 day forecast.

## Features

- **Search** by city name or ZIP code (with optional autocomplete suggestions).
- **Current conditions** with the city, state and country, current temperature, condition, and today's high and low.
- **Background images** that change with the weather (sunny, cloudy, rainy, snowy).
- **Saved locations:** save the current place, click one to view its weather, or remove it. The list is kept in the browser's `localStorage`.
- **Hourly view:** a Chart.js chart combining a temperature line and rainfall bars for the current day.
- **3 Day Forecast view:** a table with each day's conditions, high and low.
- Loading, "location not found" and network error messages; keyboard accessible with visible focus.

## Built with

Vue 3 (Composition API) · Vite · Pinia · Vue Router (hash mode) · Chart.js with vue-chartjs · Vitest

## Run it locally

```bash
npm install
cp .env.example .env      # then paste your Weather API key into .env
npm run dev
```

No key yet? Set `VITE_USE_SAMPLE=true` in `.env` to use built-in sample data while developing.

```bash
npm test          # run the automated tests
npm run build     # production build into dist/
```

## Deploy to GitHub Pages

1. Push this code to a **public** GitHub repository named `skyside-weather-app` (the name must match `base` in `vite.config.js`).
2. In the repository go to **Settings > Secrets and variables > Actions > New repository secret**. Name it `VITE_WEATHER_API_KEY` and paste your key as the value.
3. Go to **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Push to `main` (or run the workflow from the **Actions** tab). The workflow in `.github/workflows/deploy.yml` runs the tests, builds the site and publishes it.
5. Your site will be at `https://<your-username>.github.io/skyside-weather-app/`.

> The key is built into the site's JavaScript, so anyone can find it in their browser. Use only a free-tier key, and never commit your `.env` file.

## Project structure

```
src/
  App.vue                 page shell, background, credits
  router/                 3 routes: / , /hourly , /forecast
  stores/weatherStore.js  Pinia store: state, getters, actions, 10-minute cache
  services/               weatherService (API), storageService (localStorage), sampleData
  utils/                  condition-code mapping, formatting helpers
  components/             SearchBar, SavedLocations, NavTabs, StatusMessage,
                          CurrentWeatherCard, HourlyChart, ForecastTable
  views/                  CurrentView, HourlyView, ForecastView
public/backgrounds/       sunny.jpg, cloudy.jpg, rainy.jpg, snowy.jpg
tests/app.spec.js         automated tests
```

## Image credits

Background photos are from Pixabay, downloaded through [Photos for Class](https://www.storyboardthat.com/photos/). Pixabay license: free for most commercial use, no attribution required.

| Background | Photo | Photographer | Source |
| --- | --- | --- | --- |
| Sunny | Beach, ocean, shore, sea, coast, waves | nutraveller | https://pixabay.com/photos/beach-ocean-shore-sea-coast-waves-2413081/ |
| Cloudy | Waterfall, Kirkjufell, Iceland | xiSerge | https://pixabay.com/photos/waterfall-kirkjufell-iceland-9642279/ |
| Rainy | Person, road, street, buildings, rain | trilemedia | https://pixabay.com/photos/person-road-street-buildings-rain-5843476/ |
| Snowy | Snow, landscape, trees | NickyPe | https://pixabay.com/photos/snow-landscape-trees-7646952/ |

Weather data: [WeatherAPI.com](https://www.weatherapi.com/).
