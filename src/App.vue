<script setup>
import { computed, onMounted } from 'vue'
import { useWeatherStore } from './stores/weatherStore.js'
import SearchBar from './components/SearchBar.vue'
import SavedLocations from './components/SavedLocations.vue'
import NavTabs from './components/NavTabs.vue'
import StatusMessage from './components/StatusMessage.vue'

const store = useWeatherStore()

onMounted(() => store.init())

// The photo sits behind a dark overlay so text stays readable (contrast of at least 4.5:1).
const backgroundStyle = computed(() => {
  const key = store.backgroundKey
  if (!key) return {}
  const url = `${import.meta.env.BASE_URL}backgrounds/${key}.jpg`
  return {
    backgroundImage: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url(${url})`
  }
})

const credits = [
  ['Sunny', 'nutraveller', 'https://pixabay.com/photos/beach-ocean-shore-sea-coast-waves-2413081/'],
  ['Cloudy', 'xiSerge', 'https://pixabay.com/photos/waterfall-kirkjufell-iceland-9642279/'],
  ['Rainy', 'trilemedia', 'https://pixabay.com/photos/person-road-street-buildings-rain-5843476/'],
  ['Snowy', 'NickyPe', 'https://pixabay.com/photos/snow-landscape-trees-7646952/']
]
</script>

<template>
  <div class="page" :class="store.backgroundKey ? `bg-${store.backgroundKey}` : 'bg-none'" :style="backgroundStyle">
    <a class="skip" href="#main">Skip to weather</a>

    <header class="top">
      <h1>SkySide</h1>
      <SearchBar @search="store.loadWeather($event)" />
    </header>

    <div class="layout">
      <aside>
        <SavedLocations
          :locations="store.savedLocations"
          @select="store.selectLocation($event)"
          @remove="store.removeLocation($event)"
        />
      </aside>

      <main id="main" class="panel">
        <NavTabs />
        <StatusMessage
          v-if="store.status !== 'success'"
          :status="store.status"
          :message="store.errorMessage"
          @retry="store.loadWeather(store.query)"
        />
        <RouterView />
      </main>
    </div>

    <footer class="credits">
      <p>
        Weather data from <a href="https://www.weatherapi.com/" target="_blank" rel="noopener">WeatherAPI.com</a>.
        Background photos from Pixabay via
        <a href="https://www.storyboardthat.com/photos/" target="_blank" rel="noopener">Photos for Class</a>:
        <template v-for="([label, author, url], i) in credits" :key="label">
          <a :href="url" target="_blank" rel="noopener">{{ label }} by {{ author }}</a><template v-if="i < credits.length - 1">, </template>
        </template>.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-height: 100vh;
  padding: 1.5rem 16px;
  background-color: #1e3a5f;
  background-image: linear-gradient(160deg, #1e3a5f, #0f172a);
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  color: #fff;
}
.top {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
}
h1 {
  margin: 0;
  font-size: 1.75rem;
}
.top :deep(.search) {
  flex: 1 1 320px;
}
.layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
  flex: 1;
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  align-items: start;
}
@media (min-width: 768px) {
  .layout {
    grid-template-columns: 260px 1fr;
  }
  .page {
    padding: 2rem 24px;
  }
}
.credits {
  max-width: 1100px;
  width: 100%;
  margin: 0 auto;
  font-size: 0.85rem;
}
.credits p {
  margin: 0;
  padding: 0.5rem 0.75rem;
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.55);
}
.credits a {
  color: #bfdbfe;
}
.skip {
  position: absolute;
  left: -9999px;
}
.skip:focus {
  left: 16px;
  top: 8px;
  z-index: 10;
  padding: 0.5rem 1rem;
  background: #fff;
  color: #000;
}
</style>
