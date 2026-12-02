<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getBrandDetail } from '@/api/dtk'
import type { Product } from '@/api/types'

const route = useRoute()
const loading = ref(true)
const info = ref<any>(null)
const list = ref<Product[]>([])

onMounted(async () => {
  loading.value = true
  try {
    const brandId = String(route.params.id || '')
    const data = await getBrandDetail({ brandId, pageId: 1, pageSize: 50 })
    // 详情接口第一页会带品牌信息 + list 商品
    info.value = {
      brandId: data?.brandId,
      brandName: data?.brandName,
      brandLogo: data?.brandLogo,
      brandFeatures: data?.brandFeatures,
      brandDesc: data?.brandDesc,
      ...(typeof data?.brand === 'object' ? data.brand : {}),
    }
    list.value = (data?.list || data?.goodsList || data?.products || []) as Product[]
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div>
    <a-page-header :title="info?.brandName || '品牌详情'" @back="$router.back()" />
    <a-spin :spinning="loading">
      <div v-if="info?.brandName || info?.brandLogo" class="head">
        <img v-if="info.brandLogo" :src="info.brandLogo" alt="" />
        <div>
          <div class="name">{{ info.brandName }}</div>
          <div class="desc">{{ info.brandFeatures || info.brandDesc || '' }}</div>
        </div>
      </div>
      <GoodsWaterfall :list="list" :finished="true" />
    </a-spin>
  </div>
</template>

<style scoped>
.head {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
  display: flex;
  gap: 12px;
  align-items: center;
}
.head img {
  width: 56px;
  height: 56px;
  object-fit: contain;
}
.head .name {
  font-weight: 600;
}
.head .desc {
  color: #8c8c8c;
  font-size: 12px;
  margin-top: 4px;
}
</style>
