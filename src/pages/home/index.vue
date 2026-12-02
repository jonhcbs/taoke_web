<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import IndexCarousel from '@/components/IndexCarousel.vue'
import GridMenu from '@/components/GridMenu.vue'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getGoods } from '@/api/dtk'
import { useCategoryStore } from '@/stores/category'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const categoryStore = useCategoryStore()
const activeCid = ref<string | number>('all')

const tabs = computed(() => [
  { cid: 'all', cname: '推荐' },
  ...categoryStore.categorys.map((c) => ({ cid: c.cid, cname: c.cname })),
])

const { list, loading, finished, loadMore, refresh } = useInfiniteList<Product>(async (page, pageSize) => {
  const params: Record<string, unknown> = { pageId: page, pageSize }
  if (activeCid.value !== 'all') params.cids = activeCid.value
  return getGoods(params)
})

onMounted(() => {
  categoryStore.loadCategories()
})

watch(activeCid, () => refresh())
</script>

<template>
  <div class="home-page">
    <IndexCarousel />
    <div class="section"><GridMenu /></div>

    <div class="section tabs-wrap">
      <a-tabs v-model:activeKey="activeCid" :tab-bar-gutter="12">
        <a-tab-pane v-for="tab in tabs" :key="tab.cid" :tab="tab.cname" />
      </a-tabs>
    </div>

    <div class="section">
      <div class="section-title">今日推荐</div>
      <GoodsWaterfall :list="list" :loading="loading" :finished="finished" @load-more="loadMore()" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.section {
  margin-top: 12px;
}

.tabs-wrap {
  background: #fff;
  border-radius: 12px;
  padding: 0 12px;
}

.section-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
  color: #1f1f1f;
}
</style>
