<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getDiscountGoods, getGoods, getNineNineGoods } from '@/api/dtk'
import { formatPrice, formatSales } from '@/utils/format'
import type { Product } from '@/api/types'

/**
 * 大淘客「线报 tip-off」接口当前只返回 2023 年失效数据：
 * 图床 oss.hmir.cn 已挂、商品已下架 → 无图 +「宝贝不存在」。
 * 这里改为拉取在售好价商品，用线报样式展示。
 */
const topics = [
  { value: 'new', label: '最新好价' },
  { value: 'discount', label: '折上折' },
  { value: 'nine', label: '9.9包邮' },
  { value: 'sales', label: '热销' },
]

const router = useRouter()
const topic = ref('new')
const loading = ref(false)
const list = ref<Product[]>([])

async function fetchByTopic(): Promise<Product[]> {
  const page = Math.floor(Math.random() * 5) + 1
  if (topic.value === 'discount') {
    return getDiscountGoods({ pageId: page, pageSize: 30, sort: '2' })
  }
  if (topic.value === 'nine') {
    return getNineNineGoods({ pageId: page, pageSize: 30, nineCid: -1 })
  }
  if (topic.value === 'sales') {
    return getGoods({ pageId: page, pageSize: 30, sort: '2' })
  }
  return getGoods({ pageId: page, pageSize: 30, sort: '1' })
}

function usable(p: Product) {
  return !!(p.goodsId && (p.mainPic || p.marketingMainPic))
}

async function load() {
  loading.value = true
  try {
    const rows = await fetchByTopic()
    list.value = (rows || []).filter(usable)
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
}

function openItem(item: Product) {
  router.push(`/goods/${encodeURIComponent(String(item.goodsId))}`)
}

function tipText(item: Product) {
  const coupon = Number(item.couponPrice || 0)
  const price = formatPrice(item.actualPrice)
  const sales = formatSales(item.monthSales)
  if (coupon > 0) return `券后约 ¥${price}，领 ${coupon} 元券 · 月销 ${sales}`
  return `到手约 ¥${price} · 月销 ${sales}`
}

onMounted(load)
watch(topic, load)
</script>

<template>
  <div>
    <div class="banner">
      <div class="title">优惠线报</div>
      <div class="sub">实时在售好价情报（已自动过滤失效商品）</div>
    </div>
    <div class="tabs">
      <button
        v-for="t in topics"
        :key="t.value"
        class="tab"
        :class="{ active: topic === t.value }"
        @click="topic = t.value"
      >
        {{ t.label }}
      </button>
      <a-button size="small" :loading="loading" @click="load">换一批</a-button>
    </div>
    <a-spin :spinning="loading">
      <a-empty v-if="!list.length" description="暂无线报，稍后再试" />
      <div
        v-for="(item, idx) in list"
        :key="`${item.goodsId}-${idx}`"
        class="card"
        @click="openItem(item)"
      >
        <img class="cover" :src="item.mainPic || item.marketingMainPic" :alt="item.dtitle || item.title" />
        <div class="body">
          <div class="head">
            <span class="tag">{{ Number(item.shopType) === 1 ? '天猫' : '淘宝' }}</span>
            <span class="price">券后 ¥{{ formatPrice(item.actualPrice) }}</span>
          </div>
          <div class="title">{{ item.dtitle || item.title }}</div>
          <div class="desc">{{ tipText(item) }}</div>
        </div>
      </div>
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.banner {
  background: linear-gradient(120deg, #13c2c2, #36cfc9);
  color: #fff;
  border-radius: 12px;
  padding: 18px 16px;
  margin-bottom: 12px;
  .title {
    font-weight: 700;
    font-size: 18px;
  }
  .sub {
    margin-top: 4px;
    font-size: 13px;
    opacity: 0.9;
  }
}
.tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 4px;
  align-items: center;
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
    background: #13c2c2;
    color: #fff;
  }
}
.card {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
  cursor: pointer;
}
.cover {
  width: 84px;
  height: 84px;
  border-radius: 8px;
  object-fit: cover;
  flex: 0 0 auto;
  background: #f5f5f5;
}
.body {
  flex: 1;
  min-width: 0;
}
.head {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
}
.tag {
  color: #13c2c2;
}
.price {
  color: #ff4d4f;
  font-weight: 700;
}
.title {
  margin-top: 4px;
  font-weight: 600;
  font-size: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.desc {
  margin-top: 4px;
  color: #595959;
  font-size: 13px;
}
</style>
