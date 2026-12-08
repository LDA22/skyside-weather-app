<script setup>
defineProps({
  status: { type: String, required: true }, // idle | loading | error
  message: { type: String, default: '' }
})
const emit = defineEmits(['retry'])
</script>

<template>
  <div class="status" role="status" aria-live="polite">
    <p v-if="status === 'idle'">Search for a city or ZIP code to begin.</p>
    <p v-else-if="status === 'loading'">Loading weather&hellip;</p>
    <template v-else-if="status === 'error'">
      <p class="error">{{ message }}</p>
      <button type="button" @click="emit('retry')">Try again</button>
    </template>
  </div>
</template>

<style scoped>
p {
  margin: 0 0 0.5rem;
  font-size: 1.1rem;
}
.error {
  font-weight: 600;
}
button {
  min-height: 44px;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.6);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
button:hover {
  background: rgba(255, 255, 255, 0.15);
}
</style>
