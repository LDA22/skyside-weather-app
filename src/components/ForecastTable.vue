<script setup>
import { formatDay, formatTemp, iconUrl } from '../utils/format.js'

defineProps({
  days: { type: Array, required: true } // 3 items: { date, high, low, text, icon }
})
</script>

<template>
  <div class="table-wrap">
    <table>
      <caption class="visually-hidden">
        Three day forecast
      </caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col">Conditions</th>
          <th scope="col">High</th>
          <th scope="col">Low</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(day, i) in days" :key="day.date">
          <th scope="row">{{ i === 0 ? 'Today' : formatDay(day.date) }}</th>
          <td class="cond">
            <img :src="iconUrl(day.icon)" alt="" width="40" height="40" />
            <span>{{ day.text }}</span>
          </td>
          <td>{{ formatTemp(day.high) }}</td>
          <td>{{ formatTemp(day.low) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  padding: 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.25);
  text-align: left;
}
thead th {
  font-size: 0.95rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.cond {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
