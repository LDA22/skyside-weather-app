<script setup>
import { formatPlace, formatTemp, iconUrl } from '../utils/format.js'

defineProps({
  location: { type: Object, required: true },
  current: { type: Object, required: true },
  today: { type: Object, required: true },
  isSaved: { type: Boolean, default: false }
})
const emit = defineEmits(['save'])
</script>

<template>
  <article class="card" aria-labelledby="place-name">
    <h2 id="place-name">{{ formatPlace(location) }}</h2>
    <div class="now">
      <p class="temp">{{ formatTemp(current.temp) }}</p>
      <div class="condition">
        <img :src="iconUrl(current.icon)" :alt="current.text" width="64" height="64" />
        <span>{{ current.text }}</span>
      </div>
    </div>
    <p class="range">
      <span>High {{ formatTemp(today.high) }}</span>
      <span aria-hidden="true">/</span>
      <span>Low {{ formatTemp(today.low) }}</span>
    </p>
    <button type="button" :disabled="isSaved" @click="emit('save')">
      {{ isSaved ? 'Saved' : 'Save location' }}
    </button>
  </article>
</template>

<style scoped>
h2 {
  margin: 0 0 0.5rem;
  font-size: 1.75rem;
}
.now {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
}
.temp {
  margin: 0;
  font-size: 4rem;
  font-weight: 700;
  line-height: 1;
}
.condition {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.25rem;
}
.range {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
  font-size: 1.2rem;
}
button {
  min-height: 44px;
  padding: 0 1.25rem;
  border: 0;
  border-radius: 8px;
  background: #2563eb;
  color: #fff;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
}
button:disabled {
  background: #475569;
  cursor: default;
}
</style>
