<script setup lang="ts">
import { reactive, ref } from 'vue'
import { saveReport } from '@/api/report'
import { toastSuccess } from '@/utils/message'

const loading = ref(false)
const form = reactive({
  content: '',
  type: 'feedback',
  contact: '',
})

async function submit() {
  loading.value = true
  try {
    await saveReport({ ...form })
    toastSuccess('提交成功，感谢反馈')
    form.content = ''
    form.contact = ''
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <a-page-header title="意见反馈 / 举报" @back="$router.back()" />
    <a-card>
      <a-form layout="vertical" @finish="submit">
        <a-form-item label="类型">
          <a-radio-group v-model:value="form.type">
            <a-radio-button value="feedback">反馈</a-radio-button>
            <a-radio-button value="report">举报</a-radio-button>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="内容" required>
          <a-textarea v-model:value="form.content" :rows="5" placeholder="请描述问题" />
        </a-form-item>
        <a-form-item label="联系方式">
          <a-input v-model:value="form.contact" placeholder="选填：邮箱 / QQ / 微信" />
        </a-form-item>
        <a-button type="primary" html-type="submit" block :loading="loading">提交</a-button>
      </a-form>
    </a-card>
  </div>
</template>
