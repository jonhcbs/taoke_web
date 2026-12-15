<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  AppstoreOutlined,
  GiftOutlined,
  HeartOutlined,
  HomeOutlined,
  SearchOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { useDevice } from '@/hooks/useDevice'
import { useSiteStore } from '@/stores/site'
import { useUserStore } from '@/stores/user'
import { TAB_ROUTES } from '@/constants'

const route = useRoute()
const router = useRouter()
const { isMobile } = useDevice()
const site = useSiteStore()
const user = useUserStore()

const iconMap: Record<string, any> = {
  HomeOutlined,
  GiftOutlined,
  AppstoreOutlined,
  HeartOutlined,
  UserOutlined,
}

const pcNav = [
  { path: '/', title: '首页' },
  { path: '/nine-nine', title: '9.9包邮' },
  { path: '/cates', title: '分类' },
  { path: '/brand', title: '品牌' },
  { path: '/rank', title: '排行榜' },
  { path: '/zhe', title: '折上折' },
  { path: '/dyn', title: '动态' },
  { path: '/hao', title: '好价' },
  { path: '/xb', title: '线报' },
]

const activeTab = computed(() => route.path)
const showTabbar = computed(() => isMobile.value && !route.meta.hideTabbar)
const icpDomain = computed(() => String(site.config.icpDomain || '').trim())
const copyrightText = computed(() => String(site.config.copyrightText || '').trim())
const showFooter = computed(() => !!(icpDomain.value || copyrightText.value))

function beianHref(value: string) {
  if (/^https?:\/\//i.test(value)) return value
  return 'https://beian.miit.gov.cn/'
}

function isNavActive(path: string) {
  if (path === '/') return activeTab.value === '/'
  return activeTab.value === path || activeTab.value.startsWith(`${path}/`)
}

function go(path: string, auth?: boolean) {
  if (auth && !user.isLogin) {
    router.push({ path: '/login', query: { redirect: path } })
    return
  }
  router.push(path)
}
</script>

<template>
  <div class="basic-layout" :class="{ mobile: isMobile }">
    <header class="app-header">
      <div class="header-inner">
        <div class="brand" @click="router.push('/')">
          <span class="logo">{{ site.appName.slice(0, 1) || '折' }}</span>
          <span class="name">{{ site.appName }}</span>
        </div>

        <nav v-if="!isMobile" class="pc-nav">
          <a
            v-for="item in pcNav"
            :key="item.path"
            :class="{ active: isNavActive(item.path) }"
            @click.prevent="go(item.path)"
          >
            {{ item.title }}
          </a>
        </nav>

        <div class="header-actions">
          <a-button type="text" class="search-btn" @click="router.push('/search')">
            <template #icon><SearchOutlined /></template>
            <span v-if="!isMobile">搜索优惠</span>
          </a-button>
          <template v-if="!isMobile">
            <a-button v-if="!user.isLogin" type="primary" @click="router.push('/login')">登录</a-button>
            <a-dropdown v-else>
              <a class="user-entry" @click.prevent>
                <a-avatar :src="user.user?.picture" :size="28">{{ user.displayName.slice(0, 1) }}</a-avatar>
                <span>{{ user.displayName }}</span>
              </a>
              <template #overlay>
                <a-menu>
                  <a-menu-item @click="router.push('/profile')">个人中心</a-menu-item>
                  <a-menu-item @click="router.push('/order')">我的订单</a-menu-item>
                  <a-menu-item @click="router.push('/setting')">设置</a-menu-item>
                  <a-menu-divider />
                  <a-menu-item @click="user.doLogout()">退出登录</a-menu-item>
                </a-menu>
              </template>
            </a-dropdown>
          </template>
        </div>
      </div>
    </header>

    <main class="app-main" :class="{ 'with-tabbar': showTabbar }">
      <div class="page-container">
        <router-view />
      </div>
      <footer v-if="showFooter" class="site-footer">
        <a
          v-if="icpDomain"
          class="footer-link"
          :href="beianHref(icpDomain)"
          target="_blank"
          rel="noopener noreferrer"
        >{{ icpDomain }}</a>
        <span v-if="copyrightText">{{ copyrightText }}</span>
      </footer>
    </main>

    <nav v-if="showTabbar" class="mobile-tabbar">
      <button
        v-for="tab in TAB_ROUTES"
        :key="tab.path"
        class="tab-item"
        :class="{ active: isNavActive(tab.path) }"
        @click="go(tab.path, (tab as any).auth)"
      >
        <component :is="iconMap[tab.icon]" class="tab-icon" />
        <span>{{ tab.title }}</span>
      </button>
    </nav>
  </div>
</template>

<style scoped lang="scss">
.basic-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f5f8ff 0%, #f7f7f7 220px, #f5f5f5 100%);
}

.app-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #eef0f4;
}

.header-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 16px;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;
}

.logo {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: linear-gradient(135deg, #1677ff, #69b1ff);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}

.name {
  font-size: 16px;
  font-weight: 700;
  color: #1f1f1f;
}

.pc-nav {
  display: flex;
  gap: 4px;
  flex: 1;
  overflow-x: auto;

  a {
    padding: 6px 12px;
    border-radius: 6px;
    color: #595959;
    white-space: nowrap;
    cursor: pointer;

    &:hover,
    &.active {
      color: #1677ff;
      background: #e6f4ff;
    }
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.user-entry {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #262626;
}

.app-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;

  &.with-tabbar {
    padding-bottom: calc(56px + env(safe-area-inset-bottom));
  }
}

.site-footer {
  margin-top: auto;
  padding: 20px 16px 16px;
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  color: #8c8c8c;
  font-size: 13px;
  line-height: 1.6;
  text-align: center;
}

.footer-link {
  color: #8c8c8c;

  &:hover {
    color: #1677ff;
  }
}

.page-container {
  max-width: 1440px;
  margin: 0 auto;
  padding: 12px 16px 24px;
}

.mobile-tabbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  height: calc(56px + env(safe-area-inset-bottom));
  padding-bottom: env(safe-area-inset-bottom);
  background: #fff;
  border-top: 1px solid #f0f0f0;
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

.tab-item {
  border: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  color: #8c8c8c;
  font-size: 11px;
  min-height: 44px;

  &.active {
    color: #1677ff;
  }
}

.tab-icon {
  font-size: 18px;
}

.basic-layout.mobile .name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
