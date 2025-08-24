import { createRouter, createWebHistory } from 'vue-router'
import UnitEconomyView from '../views/UnitEconomyView.vue'

const routes = [
  {
    path: '/unit-economy',
    name: 'unit-economy',
    component: UnitEconomyView
  },
]

const router = createRouter({
  history: createWebHistory(process.env.BASE_URL),
  routes
})

export default router
