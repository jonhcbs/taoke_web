<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getMeituan } from '@/api/zhe'
import { copyText, openExternal } from '@/utils/format'
import { toastSuccess } from '@/utils/message'

const loading = ref(true)
const data = ref<any>(null)

onMounted(async () => {
  try {
    data.value = await getMeituan()
  } finally {
    loading.value = false
  }
})

function open() {
  const url = data.value?.url || data.value?.link || data.value?.data?.url
  if (typeof url === 'string' && url.startsWith('http')) openExternal(url)
  else if (typeof data.value === 'string' && data.value.startsWith('http')) openExternal(data.value)
}

async function copy() {
  await copyText(String(data.value?.tpwd || data.value?.url || JSON.stringify(data.value)))
  toastSuccess('已复制')
}
</script>

<template>
  <div>
    <a-page-header title="美团领券" @back="$router.back()" />
    <a-card>
      <a-spin :spinning="loading">
        <a-result status="warning" title="美团外卖 / 团购优惠" sub-title="领取优惠后跳转美团完成下单">
          <template #extra>
            <a-space>
              <a-button type="primary" size="large" @click="open">打开美团</a-button>
              <a-button size="large" @click="copy">复制链接</a-button>
            </a-space>
          </template>
        </a-result>
      </a-spin>
    </a-card>
  </div>
</template>
