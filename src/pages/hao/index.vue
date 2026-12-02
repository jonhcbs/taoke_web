<script setup lang="ts">
import { onMounted, ref } from 'vue'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getDiscountGoods, getGoods, getNineNineGoods } from '@/api/dtk'
import type { Product } from '@/api/types'

const loading = ref(false)
const list = ref<Product[]>([])

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function uniqByGoodsId(items: Product[]): Product[] {
  const seen = new Set<string>()
  return items.filter((p) => {
    const id = String(p.goodsId || '')
    if (!id || seen.has(id)) return false
    seen.add(id)
    return true
  })
}

async function loadRandom() {
  loading.value = true
  try {
    const pageA = Math.floor(Math.random() * 8) + 1
    const pageB = Math.floor(Math.random() * 5) + 1
    const pageC = Math.floor(Math.random() * 5) + 1
    const sorts = ['0', '2', '3', '5', '6']
    const sort = sorts[Math.floor(Math.random() * sorts.length)]

    const [goods, discount, nine] = await Promise.all([
      getGoods({ pageId: pageA, pageSize: 20, sort }).catch(() => [] as Product[]),
      getDiscountGoods({ pageId: pageB, pageSize: 20, sort: '2' }).catch(() => [] as Product[]),
      getNineNineGoods({ pageId: pageC, pageSize: 20, nineCid: -1 }).catch(() => [] as Product[]),
    ])

    list.value = shuffle(
      uniqByGoodsId([...goods, ...discount, ...nine]).filter(
        (p) => p.goodsId && (p.mainPic || p.marketingMainPic),
      ),
    ).slice(0, 40)
  } finally {
    loading.value = false
  }
}

onMounted(loadRandom)
</script>

<template>
  <div>
    <div class="banner">
      <div>
        <div class="title">今日好价</div>
        <div class="sub">随机精选优惠好物，下拉刷新换一批</div>
      </div>
      <a-button type="primary" ghost :loading="loading" @click="loadRandom">换一批</a-button>
    </div>
    <a-spin :spinning="loading && !list.length">
      <GoodsWaterfall :list="list" :finished="true" />
      <a-empty v-if="!loading && !list.length" description="暂无好价商品" />
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: linear-gradient(120deg, #fa8c16, #ffc53d);
  color: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  margin-bottom: 12px;
}
.title {
  font-size: 18px;
  font-weight: 700;
}
.sub {
  margin-top: 4px;
  font-size: 13px;
  opacity: 0.9;
}
</style>
