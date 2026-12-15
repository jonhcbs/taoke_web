<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useDevice } from '@/hooks/useDevice'

const props = defineProps<{
  layout?: 'bar' | 'panel'
}>()

const router = useRouter()
const { isMobile } = useDevice()
const isPanel = computed(() => props.layout === 'panel' && !isMobile.value)

const menus = [
  { title: '排行榜', path: '/rank', color: '#ff4d4f' },
  { title: '折上折', path: '/zhe', color: '#52c41a' },
  { title: '拼多多', path: '/search', query: { type: 'pdd' }, color: '#e02e24' },
  { title: '精选品牌', path: '/brand', color: '#722ed1' },
  { title: '动态广场', path: '/dyn', query: { name: '随手拍' }, color: '#f5222d' },
  { title: '今日好价', path: '/hao', color: '#fa8c16' },
]

function onTap(item: (typeof menus)[number]) {
  if (item.path) router.push({ path: item.path, query: item.query })
}
</script>

<template>
  <div class="grid-menu" :class="{ mobile: isMobile, panel: isPanel }">
    <button v-for="item in menus" :key="item.title" class="menu-item" @click="onTap(item)">
      <span class="icon" :style="{ background: item.color }">{{ item.title.slice(0, 1) }}</span>
      <span class="label">{{ item.title }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
.grid-menu {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 8px;
  background: #fff;
  border-radius: 12px;
  padding: 12px 8px;

  &.mobile {
    grid-template-columns: repeat(4, 1fr);
  }

  &.panel {
    align-self: stretch;
    height: auto;
    grid-template-columns: repeat(3, 1fr);
    align-content: center;
    gap: 4px;
    padding: 10px 8px;
  }
}

.menu-item {
  border: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-height: 64px;
  cursor: pointer;
}

.icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}

.label {
  font-size: 12px;
  color: #434343;
}
</style>
