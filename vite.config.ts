import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import AutoImport from 'unplugin-auto-import/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_DEV_PROXY_TARGET || 'http://127.0.0.1:8082'

  return {
    plugins: [
      vue(),
      AutoImport({
        imports: ['vue', 'vue-router', 'pinia'],
        dts: 'src/auto-imports.d.ts',
      }),
      Components({
        resolvers: [
          AntDesignVueResolver({
            importStyle: false,
          }),
        ],
        dts: 'src/components.d.ts',
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': { target: proxyTarget, changeOrigin: true },
        '/tkapi': { target: proxyTarget, changeOrigin: true },
        '/pdd': { target: proxyTarget, changeOrigin: true },
        // 折淘客开放接口（首页轮播专题商品）
        '/zhe-open': {
          target: 'https://api.zhetaoke.com:10001',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/zhe-open/, ''),
        },
        '/zhe-open3': {
          target: 'https://api.zhetaoke.com:10003',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/zhe-open3/, ''),
        },
      },
    },
  }
})
