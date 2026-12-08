<script setup>
import { useWeatherStore } from '../stores/weatherStore.js'
import ForecastTable from '../components/ForecastTable.vue'
import { formatPlace } from '../utils/format.js'

const store = useWeatherStore()
</script>

<template>
  <section v-if="store.status === 'success'" aria-labelledby="forecast-heading">
    <h2 id="forecast-heading">3 Day Forecast</h2>
    <p class="place">{{ formatPlace(store.location) }}</p>
    <ForecastTable :days="store.forecastDays" />
  </section>
</template>

<style scoped>
h2 {
  margin: 0;
  font-size: 1.5rem;
}
.place {
  margin: 0.25rem 0 1rem;
  opacity: 0.9;
}
</style>
