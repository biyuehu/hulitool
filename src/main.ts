import 'mdui/mdui.css'
import 'mdui'
import '@/themes.css'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import { createApp } from 'vue'
import App from '@/App.vue'
import Router from '@/router'
import { registerGlobalErrorHandlers } from '@/utils/errorHandler'
import '@/style.css'

const app = createApp(App).use(Router).use(createPinia().use(piniaPluginPersistedstate))
registerGlobalErrorHandlers(app, Router)
app.mount('#app')
