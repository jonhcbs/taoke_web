import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/reset.css'
import App from './App.vue'
import router from './router'
import { useUserStore } from './stores/user'
import { useSiteStore } from './stores/site'
import { useCategoryStore } from './stores/category'
import './styles/global.scss'

async function bootstrap() {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(router)
  app.use(Antd)

  const user = useUserStore()
  const site = useSiteStore()
  const category = useCategoryStore()

  await Promise.all([user.bootstrap(), site.loadSite(), site.loadZheKey(), category.loadCategories().catch(() => undefined)])

  app.mount('#app')
}

bootstrap()
