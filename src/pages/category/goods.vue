<script setup lang="ts">
import { useRoute } from 'vue-router'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getGoods } from '@/api/dtk'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const route = useRoute()
const cid = route.params.cid as string

const { list, loading, finished, loadMore } = useInfiniteList<Product>(async (page, pageSize) => {
  return getGoods({ pageId: page, pageSize, cids: cid, subcid: cid })
})
</script>

<template>
  <div>
    <a-page-header title="分类商品" @back="$router.back()" />
    <GoodsWaterfall :list="list" :loading="loading" :finished="finished" @load-more="loadMore()" />
  </div>
</template>
