<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LoginGuard from '@/components/LoginGuard.vue'
import { useUserStore } from '@/stores/user'
import { myReleasedResources } from '@/api/resource'
import { getUserFiles } from '@/api/user'
import type { ResourceItem } from '@/api/types'

const router = useRouter()
const user = useUserStore()
const active = ref('moment')
const moments = ref<ResourceItem[]>([])
const files = ref<any[]>([])

onMounted(async () => {
  if (user.token && !user.user) {
    try {
      await user.refreshUser()
    } catch {
      /* ignore */
    }
  }
  if (!user.isLogin) return
  try {
    const data: any = await myReleasedResources({ page: 0, pageSize: 20 })
    moments.value = data?.content || (Array.isArray(data) ? data : [])
  } catch {
    moments.value = []
  }
  try {
    const data: any = await getUserFiles()
    files.value = data?.content || data?.list || (Array.isArray(data) ? data : [])
  } catch {
    files.value = []
  }
})
</script>

<template>
  <LoginGuard>
    <div class="profile-page">
      <div class="hero">
        <a-avatar :size="72" :src="user.user?.picture">{{ user.displayName.slice(0, 1) }}</a-avatar>
        <div class="info">
          <div class="name">{{ user.displayName }}</div>
          <div class="desc">{{ user.user?.intro || '这个人很懒，还没有简介' }}</div>
          <div class="tags">
            <a-tag v-if="user.user?.vip" color="gold">VIP</a-tag>
            <a-tag v-if="user.user?.city">{{ user.user?.city }}</a-tag>
            <a-tag v-if="user.user?.job">{{ user.user?.job }}</a-tag>
          </div>
        </div>
        <a-button @click="router.push('/setting')">设置</a-button>
      </div>

      <div class="quick">
        <a-card hoverable size="small" @click="router.push('/order')">我的订单</a-card>
        <a-card hoverable size="small" @click="router.push('/fav')">我的收藏</a-card>
        <a-card hoverable size="small" @click="router.push('/dyn/write')">发动态</a-card>
        <a-card hoverable size="small" @click="router.push('/hao')">今日好价</a-card>
      </div>

      <a-tabs v-model:activeKey="active">
        <a-tab-pane key="moment" tab="动态">
          <a-empty v-if="!moments.length" />
          <div v-for="item in moments" :key="item.id" class="moment" @click="router.push(`/dyn/${item.id}`)">
            <div class="content">{{ item.content || item.title }}</div>
            <div class="time">{{ item.createTime }}</div>
          </div>
        </a-tab-pane>
        <a-tab-pane key="media" tab="媒体">
          <a-empty v-if="!files.length" />
          <div class="media-grid">
            <div v-for="(f, i) in files" :key="i" class="media-item">
              <img v-if="f.url || f.link || f.path" :src="f.url || f.link || f.path" alt="" />
              <span v-else>{{ f.name || '文件' }}</span>
            </div>
          </div>
        </a-tab-pane>
      </a-tabs>
    </div>
  </LoginGuard>
</template>

<style scoped lang="scss">
.hero {
  display: flex;
  gap: 16px;
  align-items: center;
  background: linear-gradient(120deg, #1677ff, #69b1ff);
  color: #fff;
  border-radius: 16px;
  padding: 20px;
}
.info {
  flex: 1;
  min-width: 0;
}
.name {
  font-size: 20px;
  font-weight: 700;
}
.desc {
  opacity: 0.9;
  margin: 4px 0;
}
.quick {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  margin: 12px 0;
}
@media (min-width: 768px) {
  .quick {
    grid-template-columns: repeat(4, 1fr);
  }
}
.moment {
  background: #fff;
  border-radius: 10px;
  padding: 12px;
  margin-bottom: 8px;
  cursor: pointer;
}
.time {
  color: #8c8c8c;
  font-size: 12px;
  margin-top: 6px;
}
.media-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.media-item {
  aspect-ratio: 1;
  background: #f5f5f5;
  border-radius: 8px;
  overflow: hidden;
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}
</style>
