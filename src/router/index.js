import { createRouter, createWebHashHistory } from 'vue-router'
import CurrentView from '../views/CurrentView.vue'
import HourlyView from '../views/HourlyView.vue'
import ForecastView from '../views/ForecastView.vue'

// Hash URLs (#/hourly) keep refreshes working on GitHub Pages, which only serves static files.
export default createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'current', component: CurrentView },
    { path: '/hourly', name: 'hourly', component: HourlyView },
    { path: '/forecast', name: 'forecast', component: ForecastView },
    { path: '/:pathMatch(.*)*', redirect: '/' }
  ]
})
