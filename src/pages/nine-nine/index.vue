<script setup lang="ts">
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getNineNineGoods } from '@/api/dtk'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const { list, loading, finished, loadMore } = useInfiniteList<Product>(async (page, pageSize) => {
  return getNineNineGoods({ pageId: page, pageSize, nineCid: -1 })
})
</script>

<template>
  <div>
    <div class="banner">9.9 包邮专区</div>
    <GoodsWaterfall :list="list" :loading="loading" :finished="finished" @load-more="loadMore()" />
  </div>
</template>

<style scoped>
.banner {
  background: linear-gradient(120deg, #ff7875, #ff4d4f);
  color: #fff;
  border-radius: 12px;
  padding: 20px 16px;
  font-size: 20px;
  font-weight: 700;
  margin-bottom: 12px;
}
</style>
