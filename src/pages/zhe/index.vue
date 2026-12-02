<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getDiscountGoods } from '@/api/dtk'
import { useCategoryStore } from '@/stores/category'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const categoryStore = useCategoryStore()
/** 空字符串 = 推荐（不限分类），与 Flutter 折上折 Tab 一致 */
const activeCid = ref<string | number>('')

const { list, loading, finished, loadMore, refresh } = useInfiniteList<Product>(
  async (page, pageSize) => {
    return getDiscountGoods({
      pageId: page,
      pageSize,
      sort: '2',
      cids: activeCid.value === '' ? '' : activeCid.value,
    })
  },
  20,
)

onMounted(async () => {
  await categoryStore.loadCategories()
})

watch(activeCid, () => refresh())
</script>

<template>
  <div>
    <div class="banner">折上折 · 拍两件更优惠</div>
    <div class="tabs">
      <button class="tab" :class="{ active: activeCid === '' }" @click="activeCid = ''">推荐</button>
      <button
        v-for="item in categoryStore.categorys"
        :key="item.cid"
        class="tab"
        :class="{ active: String(item.cid) === String(activeCid) }"
        @click="activeCid = item.cid"
      >
        {{ item.cname }}
      </button>
    </div>
    <a-spin :spinning="loading && !list.length">
      <GoodsWaterfall :list="list" :loading="loading" :finished="finished" @load-more="loadMore()" />
      <a-empty v-if="!loading && !list.length" description="暂无折上折商品" />
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.banner {
  background: linear-gradient(120deg, #52c41a, #95de64);
  color: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 12px;
}
.tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
}
.tab {
  flex: 0 0 auto;
  border: none;
  background: #f5f5f5;
  color: #595959;
  border-radius: 16px;
  padding: 6px 14px;
  cursor: pointer;
  font-size: 13px;
  &.active {
    background: #52c41a;
    color: #fff;
  }
}
</style>
