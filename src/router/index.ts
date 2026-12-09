import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { toolRoutes } from './toolRoutes'

const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('@/views/HomePage.vue') },
  { path: '/about', component: () => import('@/views/AboutPage.vue') },
  { path: '/info', component: () => import('@/views/InfoPage.vue') },
  {
    path: '/tool',
    component: () => import('@/views/ToolLayout.vue'),
    children: toolRoutes.filter((r) => !r.meta.page),
  },
  {
    path: '/page',
    component: () => import('@/views/StandaloneLayout.vue'),
    children: toolRoutes.filter((r) => r.meta.page),
  },
  { path: '/:pathMatch(.*)', component: () => import('@/views/Error404Page.vue') },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})
