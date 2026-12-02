<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { listResourceCategories, listResources } from '@/api/resource'
import type { ResourceCategory, ResourceItem } from '@/api/types'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const categories = ref<ResourceCategory[]>([])
const activeName = ref('')
const list = ref<ResourceItem[]>([])
const loading = ref(false)

const emptyTip = computed(() =>
  activeName.value ? `「${activeName.value}」暂无动态，快去发布一条吧` : '暂无动态',
)

onMounted(async () => {
  try {
    const data: any = await listResourceCategories('images')
    const raw = Array.isArray(data) ? data : data?.content || []
    // 隐藏「面基」相关测试分类
    categories.value = raw.filter((c: ResourceCategory) => !String(c.name || '').includes('面基'))
  } catch {
    categories.value = []
  }
  const qName = String(route.query.name || '')
  if (qName && !qName.includes('面基')) {
    activeName.value = qName
  } else if (categories.value.length) {
    activeName.value = categories.value[0].name || ''
  }
})

watch(activeName, (name) => {
  if (name) load()
})

async function load() {
  if (!activeName.value) {
    list.value = []
    return
  }
  loading.value = true
  try {
    const data: any = await listResources({
      page: 0,
      pageSize: 30,
      name: activeName.value,
    })
    list.value = data?.content || (Array.isArray(data) ? data : [])
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function goWrite() {
  if (!user.isLogin) {
    router.push({ path: '/login', query: { redirect: '/dyn/write' } })
    return
  }
  router.push({ path: '/dyn/write', query: { name: activeName.value || undefined } })
}
</script>

<template>
  <div>
    <div class="head">
      <div class="title">动态广场</div>
      <a-button type="primary" @click="goWrite">发布</a-button>
    </div>
    <div class="tabs" v-if="categories.length">
      <button
        v-for="item in categories"
        :key="item.id || item.name"
        class="tab"
        :class="{ active: item.name === activeName }"
        @click="activeName = item.name || ''"
      >
        {{ item.name }}
      </button>
    </div>
    <a-spin :spinning="loading">
      <a-empty v-if="!list.length" :description="emptyTip" />
      <div v-for="item in list" :key="item.id" class="card" @click="router.push(`/dyn/${item.id}`)">
        <div class="user">
          <a-avatar :src="item.user?.picture" :size="36">{{ (item.user?.nickName || 'U').slice(0, 1) }}</a-avatar>
          <div>
            <div class="name">{{ item.user?.nickName || '用户' }}</div>
            <div class="time">{{ item.createTime }}</div>
          </div>
        </div>
        <div class="content">{{ item.content || item.title }}</div>
      </div>
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.title {
  font-size: 18px;
  font-weight: 700;
}
.tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}
.tab {
  flex: 0 0 auto;
  border: none;
  background: #f5f5f5;
  color: #595959;
  border-radius: 16px;
  padding: 6px 14px;
  cursor: pointer;
  font-size: 13px;
  &.active {
    background: #1677ff;
    color: #fff;
  }
}
.card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
  cursor: pointer;
}
.user {
  display: flex;
  gap: 10px;
  align-items: center;
}
.name {
  font-weight: 600;
}
.time {
  color: #8c8c8c;
  font-size: 12px;
}
.content {
  margin-top: 10px;
  white-space: pre-wrap;
}
</style>
