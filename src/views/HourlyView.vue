<script setup>
import { useWeatherStore } from '../stores/weatherStore.js'
import HourlyChart from '../components/HourlyChart.vue'
import { formatPlace } from '../utils/format.js'

const store = useWeatherStore()
</script>

<template>
  <section v-if="store.status === 'success'" aria-labelledby="hourly-heading">
    <h2 id="hourly-heading">Today's hourly forecast</h2>
    <p class="place">{{ formatPlace(store.location) }}</p>
    <HourlyChart :hours="store.hourlyToday" />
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
