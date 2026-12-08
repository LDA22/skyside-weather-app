<script setup>
import { useWeatherStore } from '../stores/weatherStore.js'
import CurrentWeatherCard from '../components/CurrentWeatherCard.vue'

const store = useWeatherStore()
</script>

<template>
  <CurrentWeatherCard
    v-if="store.status === 'success' && store.current && store.today"
    :location="store.location"
    :current="store.current"
    :today="store.today"
    :is-saved="store.isSaved"
    @save="store.saveCurrent()"
  />
</template>
