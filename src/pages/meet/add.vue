<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { addMeet } from '@/api/mianji'
import { toastSuccess } from '@/utils/message'

const router = useRouter()
const loading = ref(false)
const form = reactive({
  title: '',
  content: '',
  location: '',
})

async function submit() {
  loading.value = true
  try {
    await addMeet({ ...form })
    toastSuccess('提交成功')
    router.replace('/meet')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <a-page-header title="申请面基" @back="$router.back()" />
    <a-card>
      <a-form layout="vertical" @finish="submit">
        <a-form-item label="标题" required>
          <a-input v-model:value="form.title" placeholder="例如：周末深圳面基" />
        </a-form-item>
        <a-form-item label="地点">
          <a-input v-model:value="form.location" placeholder="城市 / 具体地点" />
        </a-form-item>
        <a-form-item label="说明" required>
          <a-textarea v-model:value="form.content" :rows="5" placeholder="介绍一下你的面基计划" />
        </a-form-item>
        <a-button type="primary" html-type="submit" block :loading="loading">提交申请</a-button>
      </a-form>
    </a-card>
  </div>
</template>
