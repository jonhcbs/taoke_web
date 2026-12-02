<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listMeet } from '@/api/mianji'
import type { MeetItem } from '@/api/types'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const user = useUserStore()
const list = ref<MeetItem[]>([])
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  try {
    const data: any = await listMeet({ page: 0, pageSize: 30 })
    list.value = data?.content || (Array.isArray(data) ? data : [])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <div class="head">
      <div class="title">面基</div>
      <a-button type="primary" @click="user.isLogin ? router.push('/meet/add') : router.push('/login')">申请面基</a-button>
    </div>
    <a-spin :spinning="loading">
      <a-empty v-if="!list.length" description="暂无面基信息" />
      <a-card v-for="item in list" :key="item.id" class="card" :title="item.title || '面基邀请'">
        <p>{{ item.content }}</p>
        <div class="meta">
          <span>{{ item.location || '地点待定' }}</span>
          <span>{{ item.createTime }}</span>
        </div>
      </a-card>
    </a-spin>
  </div>
</template>

<style scoped>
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
.card {
  margin-bottom: 10px;
}
.meta {
  display: flex;
  justify-content: space-between;
  color: #8c8c8c;
  font-size: 12px;
}
</style>
