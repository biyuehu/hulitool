import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import { type DocRouteMeta, docRoutes } from './docRoutes'

const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('@/views/HomePage.vue') },
  { path: '/about', component: () => import('@/views/AboutPage.vue') },
  { path: '/info', component: () => import('@/views/InfoPage.vue') },
  {
    path: '/doc',
    component: () => import('@/views/DocPage.vue'),
    children: docRoutes.filter((r) => !(r.meta as unknown as DocRouteMeta).page),
  },
  {
    path: '/page',
    component: () => import('@/views/DependPage.vue'),
    children: docRoutes.filter((r) => (r.meta as unknown as DocRouteMeta).page),
  },
  { path: '/:pathMatch(.*)', component: () => import('@/views/Error404Page.vue') },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})
