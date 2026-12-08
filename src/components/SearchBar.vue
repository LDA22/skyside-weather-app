<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { searchLocations } from '../services/weatherService.js'

const emit = defineEmits(['search'])

const text = ref('')
const suggestions = ref([])
let timer = null

function submit() {
  const value = text.value.trim()
  if (!value) return // empty or whitespace-only input makes no request
  emit('search', value)
}

// Debounced autocomplete: waits 400 ms after typing stops before calling the API.
function onInput() {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    suggestions.value = await searchLocations(text.value)
  }, 400)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <form class="search" role="search" @submit.prevent="submit">
    <label class="visually-hidden" for="location-input">Search for a city or ZIP code</label>
    <input
      id="location-input"
      v-model="text"
      type="search"
      list="location-suggestions"
      placeholder="Search city or ZIP code"
      autocomplete="off"
      @input="onInput"
    />
    <datalist id="location-suggestions">
      <option v-for="s in suggestions" :key="s" :value="s" />
    </datalist>
    <button type="submit">Search</button>
  </form>
</template>

<style scoped>
.search {
  display: flex;
  gap: 0.5rem;
  width: 100%;
}
input {
  flex: 1;
  min-height: 44px;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.5);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.95);
  color: #111;
  font-size: 1rem;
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
button:hover {
  background: #1d4ed8;
}
</style>
