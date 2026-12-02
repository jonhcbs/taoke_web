<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createResource, listResourceCategories } from '@/api/resource'
import type { ResourceCategory } from '@/api/types'
import { toastError, toastSuccess } from '@/utils/message'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const categories = ref<ResourceCategory[]>([])
const form = reactive({
  content: '',
  cateName: String(route.query.name || ''),
})

onMounted(async () => {
  try {
    const data: any = await listResourceCategories('images')
    categories.value = Array.isArray(data) ? data : data?.content || []
    if (!form.cateName && categories.value.length) {
      form.cateName = categories.value[0].name || ''
    }
  } catch {
    categories.value = []
  }
})

async function submit() {
  if (!form.content.trim()) {
    toastError('请填写内容')
    return
  }
  if (!form.cateName) {
    toastError('请选择分类')
    return
  }
  loading.value = true
  try {
    // 对齐后端 CreateOneResourceParams：cateName / content / type
    await createResource({
      cateName: form.cateName,
      content: form.content,
      type: 'app',
    })
    toastSuccess('发布成功')
    router.replace({ path: '/dyn', query: { name: form.cateName } })
  } catch {
    /* request 层已 toast */
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <a-page-header title="发布动态" @back="$router.back()" />
    <a-card>
      <a-form :model="form" layout="vertical" @finish="submit">
        <a-form-item
          label="分类"
          name="cateName"
          :rules="[{ required: true, message: '请选择分类' }]"
        >
          <a-select v-model:value="form.cateName" placeholder="选择分类">
            <a-select-option v-for="c in categories" :key="c.id || c.name" :value="c.name">
              {{ c.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item
          label="内容"
          name="content"
          :rules="[{ required: true, message: '请填写内容' }]"
        >
          <a-textarea v-model:value="form.content" :rows="6" placeholder="分享点什么..." />
        </a-form-item>
        <a-button type="primary" html-type="submit" block :loading="loading">发布</a-button>
      </a-form>
    </a-card>
  </div>
</template>
