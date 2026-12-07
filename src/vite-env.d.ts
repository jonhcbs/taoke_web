/// <reference types="vite/client" />

import 'vue-router'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    tab?: boolean
    auth?: boolean
    blank?: boolean
    hidden?: boolean
    /** 商品详情等自带底栏时隐藏主导航 Tab */
    hideTabbar?: boolean
  }
}

interface ImportMetaEnv {
  readonly VITE_API_BASE: string
  readonly VITE_APP_TITLE: string
  /** 仅开发代理用，见 vite.config.ts */
  readonly VITE_DEV_PROXY_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}
