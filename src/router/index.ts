import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import DocData from '@/json/DocData.json'

const docModules = import.meta.glob('../components/doc/**/*.vue')

const routes: RouteRecordRaw[] = [
  { path: '/', component: () => import('@/views/HomePage.vue') },
  { path: '/about', component: () => import('@/views/AboutPage.vue') },
  { path: '/info', component: () => import('@/views/InfoPage.vue') },
  {
    path: '/doc',
    component: () => import('@/views/DocPage.vue'),
    children: DocData.map((item) => ({
      path: item.type,
      component: docModules[`../components/doc/${item.component}.vue`],
      meta: { keepAlive: false, docType: item.type },
    })),
  },
  { path: '/page/:pageType', component: () => import('@/views/DependPage.vue'), meta: { keepAlive: false } },
  { path: '/:pathMatch(.*)', component: () => import('@/views/Error404Page.vue'), meta: { keepAlive: false } },
]

export default createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})
