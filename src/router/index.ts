import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'
import { getToken } from '@/utils/auth'
import { useSiteStore } from '@/stores/site'

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const site = useSiteStore()
  document.title = `${to.meta.title || '页面'} - ${site.appName || '折扣网'}`

  if (to.meta.auth && !getToken()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
})

export default router
