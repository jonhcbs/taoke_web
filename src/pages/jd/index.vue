<script setup lang="ts">
import { onMounted, ref } from 'vue'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getJdNines, getJdPhb, getJdSearch } from '@/api/dtk'
import type { Product } from '@/api/types'

const loading = ref(false)
const keyword = ref('热销')
const list = ref<Product[]>([])
const errorTip = ref('')

function mapJdRows(raw: any): Product[] {
  const rows = raw?.list || raw?.data?.list || (Array.isArray(raw) ? raw : [])
  return (rows || [])
    .map((p: any, idx: number) => ({
      goodsId: String(p.goodsId || p.skuId || p.itemId || idx),
      title: p.skuName || p.title || p.goodsName || '京东商品',
      dtitle: p.skuName || p.title || p.goodsName || '京东商品',
      mainPic: p.picUrl || p.imageUrl || p.mainPic || p.picMain || '',
      imgs: '',
      detailPics: '',
      originalPrice: Number(p.price || p.originalPrice || 0),
      actualPrice: Number(p.lowestCouponPrice || p.actualPrice || p.price || 0),
      couponPrice: Number(p.couponPrice || 0),
      monthSales: Number(p.inOrderCount30Days || p.monthSales || 0),
      twoHoursSales: 0,
      dailySales: 0,
      shopName: p.shopName || '京东',
      shopType: 0,
      shopLogo: '',
      brandName: '',
      couponLink: p.couponLink || '',
      couponStartTime: '',
      couponEndTime: '',
      commissionRate: 0,
      cid: 0,
      subcid: [],
      desc: '',
      itemLink: p.materialUrl || p.itemUrl,
      ...p,
    }))
    .filter((p: Product) => p.mainPic)
}

async function tryFetch(fn: () => Promise<any>) {
  try {
    return mapJdRows(await fn())
  } catch {
    return [] as Product[]
  }
}

onMounted(() => search())

async function search() {
  loading.value = true
  errorTip.value = ''
  list.value = []
  try {
    // 大淘客京东接口若未开通会 403，后端再包装成「网络繁忙」
    let rows = await tryFetch(() =>
      getJdSearch({ keyword: keyword.value, pageId: 1, pageSize: 30 }),
    )
    if (!rows.length) {
      rows = await tryFetch(() => getJdNines({ pageId: 1, pageSize: 30, sort: 0 }))
    }
    if (!rows.length) {
      rows = await tryFetch(() => getJdPhb({ page: 1, pageSize: 30 }))
    }
    list.value = rows
    if (!rows.length) {
      errorTip.value = '京东商品暂不可用：大淘客京东联盟接口返回无权限（403）'
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div>
    <div class="banner">京东精选</div>
    <a-input-search
      v-model:value="keyword"
      enter-button="搜索"
      placeholder="搜索京东商品"
      style="margin-bottom: 12px"
      @search="search"
    />
    <a-alert v-if="errorTip" type="warning" show-icon :message="errorTip" style="margin-bottom: 12px" />
    <a-spin :spinning="loading">
      <GoodsWaterfall :list="list" :finished="true" />
      <a-empty v-if="!loading && !list.length && !errorTip" />
    </a-spin>
  </div>
</template>

<style scoped>
.banner {
  background: linear-gradient(120deg, #f5222d, #ff7875);
  color: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  font-weight: 700;
  margin-bottom: 12px;
}
</style>
