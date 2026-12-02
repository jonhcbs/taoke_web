<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getElm } from '@/api/zhe'
import { copyText, openExternal } from '@/utils/format'
import { toastSuccess } from '@/utils/message'

const loading = ref(true)
const data = ref<any>(null)

onMounted(async () => {
  try {
    data.value = await getElm()
  } finally {
    loading.value = false
  }
})

function open() {
  const url = data.value?.url || data.value?.link || data.value?.data?.url || data.value?.redirect
  if (typeof url === 'string' && url.startsWith('http')) openExternal(url)
  else if (typeof data.value === 'string' && data.value.startsWith('http')) openExternal(data.value)
}

async function copy() {
  const text = data.value?.tpwd || data.value?.password || JSON.stringify(data.value)
  await copyText(String(text))
  toastSuccess('已复制')
}
</script>

<template>
  <div>
    <a-page-header title="饿了么优惠" @back="$router.back()" />
    <a-card>
      <a-spin :spinning="loading">
        <a-result status="info" title="饿了么外卖优惠" sub-title="点击下方按钮领取红包/优惠">
          <template #extra>
            <a-space>
              <a-button type="primary" size="large" @click="open">立即领取</a-button>
              <a-button size="large" @click="copy">复制口令</a-button>
            </a-space>
          </template>
        </a-result>
        <pre v-if="data" class="raw">{{ data }}</pre>
      </a-spin>
    </a-card>
  </div>
</template>

<style scoped>
.raw {
  margin-top: 12px;
  background: #f5f5f5;
  padding: 12px;
  border-radius: 8px;
  white-space: pre-wrap;
  word-break: break-all;
  font-size: 12px;
}
</style>
