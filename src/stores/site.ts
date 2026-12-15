import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getSiteConfig } from '@/api/public'
import { getZheAppKey, getZheConfig } from '@/api/zhe'
import type { SiteConfig } from '@/api/types'
import { APP_TITLE } from '@/constants'
import { applyAnalyticsScript } from '@/utils/analytics'

export const useSiteStore = defineStore('site', () => {
  const config = ref<SiteConfig>({})
  const zheAppKey = ref('')
  const zheSid = ref('')
  const zhePid = ref('')
  const appName = ref(APP_TITLE)

  async function loadSite() {
    try {
      const data = await getSiteConfig()
      config.value = data || {}
      applyAnalyticsScript(config.value.analyticsScript)
      // 品牌名以前端配置为准（折扣网），避免被后台旧站名覆盖
      appName.value = APP_TITLE
    } catch {
      applyAnalyticsScript('')
      appName.value = APP_TITLE
    }
  }

  async function loadZheKey() {
    try {
      const cfg = await getZheConfig()
      if (cfg && typeof cfg === 'object') {
        zheAppKey.value = cfg.appKey || ''
        zheSid.value = cfg.sid || ''
        zhePid.value = cfg.pid || ''
        if (zheAppKey.value) return
      }
    } catch {
      /* fallback below */
    }
    try {
      const key = await getZheAppKey()
      zheAppKey.value = typeof key === 'string' ? key : (key as any)?.data || (key as any)?.appKey || ''
    } catch {
      /* ignore */
    }
  }

  return { config, zheAppKey, zheSid, zhePid, appName, loadSite, loadZheKey }
})
