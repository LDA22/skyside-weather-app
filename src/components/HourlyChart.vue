<script setup>
import { computed } from 'vue'
import { Chart } from 'vue-chartjs'
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  CategoryScale,
  Legend,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip
} from 'chart.js'
import { formatHour } from '../utils/format.js'

ChartJS.register(
  BarController, BarElement, CategoryScale, Legend,
  LineController, LineElement, LinearScale, PointElement, Tooltip
)

const props = defineProps({
  hours: { type: Array, default: () => [] } // 24 points: { time, temp, rain, chance }
})

const chartData = computed(() => ({
  labels: props.hours.map((h) => formatHour(h.time)),
  datasets: [
    {
      type: 'line',
      label: 'Temperature (°F)',
      data: props.hours.map((h) => h.temp),
      yAxisID: 'yTemp',
      borderColor: '#f97316',
      backgroundColor: '#f97316',
      tension: 0.3,
      pointRadius: 2,
      order: 1
    },
    {
      type: 'bar',
      label: 'Rain (inches)',
      data: props.hours.map((h) => h.rain),
      yAxisID: 'yRain',
      backgroundColor: 'rgba(56, 189, 248, 0.7)',
      borderColor: '#38bdf8',
      borderWidth: 1,
      order: 2
    }
  ]
}))

const textColor = '#f8fafc'
const gridColor = 'rgba(255, 255, 255, 0.15)'

const chartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { labels: { color: textColor } },
    tooltip: {
      callbacks: {
        afterBody: (items) => {
          const point = props.hours[items[0].dataIndex]
          return point ? `Chance of rain: ${point.chance}%` : ''
        }
      }
    }
  },
  scales: {
    x: { ticks: { color: textColor, maxTicksLimit: 12 }, grid: { color: gridColor } },
    yTemp: {
      type: 'linear',
      position: 'left',
      title: { display: true, text: 'Temperature (°F)', color: textColor },
      ticks: { color: textColor },
      grid: { color: gridColor }
    },
    yRain: {
      type: 'linear',
      position: 'right',
      min: 0,
      suggestedMax: 0.1,
      title: { display: true, text: 'Rain (inches)', color: textColor },
      ticks: { color: textColor },
      grid: { drawOnChartArea: false }
    }
  }
}))

const summary = computed(() => {
  if (props.hours.length === 0) return ''
  const temps = props.hours.map((h) => h.temp)
  const total = props.hours.reduce((sum, h) => sum + h.rain, 0)
  return (
    `Hourly chart for today. Temperature ranges from ${Math.round(Math.min(...temps))} ` +
    `to ${Math.round(Math.max(...temps))} degrees Fahrenheit. ` +
    `Total expected rain is ${total.toFixed(2)} inches.`
  )
})
</script>

<template>
  <p v-if="hours.length === 0" class="empty">
    Search for a location to see the hourly forecast.
  </p>
  <div v-else class="chart-wrap" role="img" :aria-label="summary">
    <Chart type="bar" :data="chartData" :options="chartOptions" />
  </div>
</template>

<style scoped>
.chart-wrap {
  position: relative;
  height: 360px;
}
@media (max-width: 600px) {
  .chart-wrap {
    height: 260px;
  }
}
.empty {
  margin: 0;
}
</style>
