<script setup lang="ts">
import { ref, watch } from 'vue'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getDdq, getHotDay, getTop } from '@/api/dtk'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const mode = ref<'top' | 'hot' | 'ddq'>('top')
const ddqInfo = ref<any>(null)

const { list, loading, finished, loadMore, refresh } = useInfiniteList<Product>(async (page, pageSize) => {
  if (mode.value === 'top') return getTop({ pageId: page, pageSize, rankType: 1 })
  if (mode.value === 'hot') return getHotDay({ pageId: page, pageSize })
  const data = await getDdq({ roundTime: '' })
  ddqInfo.value = data
  return data?.goodsList || data?.list || []
})

watch(mode, () => refresh())
</script>

<template>
  <div>
    <div class="banner">排行榜 / 咚咚抢</div>
    <a-radio-group v-model:value="mode" button-style="solid" style="margin-bottom: 12px">
      <a-radio-button value="top">热销榜</a-radio-button>
      <a-radio-button value="hot">每日爆品</a-radio-button>
      <a-radio-button value="ddq">咚咚抢</a-radio-button>
    </a-radio-group>
    <GoodsWaterfall :list="list" :loading="loading" :finished="finished || mode === 'ddq'" @load-more="loadMore()" />
  </div>
</template>

<style scoped>
.banner {
  background: linear-gradient(120deg, #fa8c16, #fa541c);
  color: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 12px;
}
</style>
