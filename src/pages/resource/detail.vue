<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { findResourceById } from '@/api/resource'
import { addComment, findResourceComment } from '@/api/public'
import type { ResourceItem } from '@/api/types'
import { useUserStore } from '@/stores/user'
import { toastSuccess } from '@/utils/message'

const route = useRoute()
const user = useUserStore()
const loading = ref(true)
const item = ref<ResourceItem | null>(null)
const comments = ref<any[]>([])
const form = reactive({ content: '' })

onMounted(async () => {
  loading.value = true
  try {
    item.value = await findResourceById(route.params.id as string)
    const data: any = await findResourceComment({ id: route.params.id, resourceId: route.params.id })
    comments.value = data?.content || data?.list || (Array.isArray(data) ? data : [])
  } finally {
    loading.value = false
  }
})

async function send() {
  if (!user.isLogin) return
  await addComment({ resourceId: route.params.id, content: form.content, id: route.params.id })
  toastSuccess('评论成功')
  form.content = ''
  const data: any = await findResourceComment({ id: route.params.id, resourceId: route.params.id })
  comments.value = data?.content || data?.list || (Array.isArray(data) ? data : [])
}
</script>

<template>
  <div>
    <a-page-header title="动态详情" @back="$router.back()" />
    <a-spin :spinning="loading">
      <a-card v-if="item">
        <div class="user">
          <a-avatar :src="item.user?.picture">{{ (item.user?.nickName || 'U').slice(0, 1) }}</a-avatar>
          <div>
            <div class="name">{{ item.user?.nickName || '用户' }}</div>
            <div class="time">{{ item.createTime }}</div>
          </div>
        </div>
        <div class="content">{{ item.content || item.title }}</div>
      </a-card>

      <a-card title="评论" style="margin-top: 12px">
        <div v-for="(c, i) in comments" :key="i" class="comment">
          <div class="c-name">{{ c.user?.nickName || c.username || '用户' }}</div>
          <div>{{ c.content || c.text }}</div>
        </div>
        <a-empty v-if="!comments.length" />
        <div v-if="user.isLogin" class="editor">
          <a-textarea v-model:value="form.content" :rows="3" placeholder="说点什么" />
          <a-button type="primary" style="margin-top: 8px" @click="send">发送评论</a-button>
        </div>
      </a-card>
    </a-spin>
  </div>
</template>

<style scoped>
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
  margin-top: 12px;
  white-space: pre-wrap;
}
.comment {
  padding: 8px 0;
  border-bottom: 1px solid #f5f5f5;
}
.c-name {
  font-weight: 600;
  margin-bottom: 4px;
}
.editor {
  margin-top: 12px;
}
</style>
