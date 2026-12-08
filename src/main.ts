/*
 * @Author: Biyuehu biyuehuya@gmail.com
 * @Blog: https://hotaru.icu
 * @Date: 2023-06-26 11:43:06
 */
/* Vue */

/* Mdui样式库 */
import 'mdui/mdui.css'
import 'mdui'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
/* Pinia与持久化存储 */
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import App from '@/App.vue'
import * as Func from '@/function'
/* 路由 */
import Router from '@/router'
/* 全局样式 */
import '@/style.css'

/* 创建Vue与Pinia应用 */
const app = createApp(App)
const pinia = createPinia()

/* Vue挂载对象与装载插件 */
app.config.globalProperties.$func = Func
app.use(Router)
app.use(pinia)
app.use(ElementPlus)

/* Pinia装载插件 */
pinia.use(piniaPluginPersistedstate)

/* Vue，启动！ */
app.mount('#app')
