<script setup>
defineProps({
  locations: { type: Array, required: true } // [{ label, query }]
})
const emit = defineEmits(['select', 'remove'])
</script>

<template>
  <section class="saved panel" aria-labelledby="saved-heading">
    <h2 id="saved-heading">Saved locations</h2>
    <p v-if="locations.length === 0" class="empty">No saved locations yet.</p>
    <ul v-else>
      <li v-for="loc in locations" :key="loc.label">
        <button type="button" class="name" @click="emit('select', loc.label)">
          {{ loc.label }}
        </button>
        <button
          type="button"
          class="remove"
          :aria-label="`Remove ${loc.label}`"
          @click="emit('remove', loc.label)"
        >
          &times;
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h2 {
  margin: 0 0 0.75rem;
  font-size: 1.1rem;
}
.empty {
  margin: 0;
  opacity: 0.85;
}
ul {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  display: flex;
  gap: 0.25rem;
}
.name {
  flex: 1;
  min-height: 44px;
  padding: 0 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-size: 0.95rem;
  text-align: left;
  cursor: pointer;
}
.name:hover {
  background: rgba(255, 255, 255, 0.15);
}
.remove {
  width: 44px;
  min-height: 44px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font-size: 1.4rem;
  line-height: 1;
  cursor: pointer;
}
.remove:hover {
  background: rgba(220, 38, 38, 0.6);
}
</style>
