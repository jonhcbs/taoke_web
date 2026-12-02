<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Product } from '@/api/types'
import { formatPrice, formatSales } from '@/utils/format'

const props = defineProps<{ item: Product }>()
const router = useRouter()

const title = computed(() => props.item.dtitle || props.item.title || '商品')
const cover = computed(() => props.item.mainPic || props.item.marketingMainPic || '')
const shopTypeText = computed(() => (Number(props.item.shopType) === 1 ? '天猫' : '淘宝'))
const couponNum = computed(() => {
  const n = Number(props.item.couponPrice || 0)
  if (!n) return ''
  return Number.isInteger(n) ? String(n) : n.toFixed(n % 1 === 0 ? 0 : 1).replace(/\.0$/, '')
})
const actual = computed(() => formatPrice(props.item.actualPrice))
const origin = computed(() => formatPrice(props.item.originalPrice))

function open() {
  // Flutter 瀑布流卡片进详情用 id/goodsId
  const id = props.item.goodsId || props.item.id
  if (!id) return
  router.push(`/goods/${encodeURIComponent(String(id))}`)
}
</script>

<template>
  <div class="goods-card" @click="open">
    <div class="cover-wrap">
      <img v-if="cover" class="cover" :src="cover" :alt="title" loading="lazy" />
      <div v-else class="cover placeholder">暂无图片</div>
    </div>

    <div class="body">
      <div class="top-row">
        <span class="shop-type" :class="{ tmall: item.shopType === 1 }">{{ shopTypeText }}</span>
        <span class="sales">月销{{ formatSales(item.monthSales) }}</span>
      </div>

      <div class="title">{{ title }}</div>

      <div v-if="couponNum" class="coupon-pill">领 {{ couponNum }} 元券</div>

      <div class="price-row">
        <span class="qh">券后</span>
        <span class="yen">¥</span>
        <span class="actual">{{ actual }}</span>
        <span v-if="item.originalPrice" class="origin">原价{{ origin }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.goods-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  padding-bottom: 12px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 18px rgba(22, 119, 255, 0.1);
  }
}

.cover-wrap {
  aspect-ratio: 1;
  background: #f5f5f5;
}

.cover {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  border-radius: 12px 12px 0 0;

  &.placeholder {
    display: grid;
    place-items: center;
    color: #bbb;
    font-size: 12px;
  }
}

.body {
  padding: 6px 8px 0;
}

.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.shop-type {
  flex-shrink: 0;
  padding: 0 6px;
  border-radius: 3px;
  font-size: 11px;
  line-height: 18px;
  color: #fff;
  background: #1677ff;

  &.tmall {
    background: #e6162d;
  }
}

.sales {
  color: #8c8c8c;
  font-size: 11px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.title {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.35;
  color: #1f1f1f;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.coupon-pill {
  margin-top: 6px;
  display: inline-block;
  padding: 2px 10px;
  border-radius: 50px;
  border: 1px solid #1677ff;
  color: #1677ff;
  font-size: 12px;
  line-height: 18px;
}

.price-row {
  margin-top: 10px;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 2px;
  min-height: 22px;
}

.qh {
  margin-right: 2px;
  color: #1677ff;
  font-size: 12px;
}

.yen {
  color: rgba(22, 119, 255, 0.85);
  font-size: 13px;
  font-weight: 700;
}

.actual {
  color: #1677ff;
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
}

.origin {
  margin-left: 4px;
  color: #8c8c8c;
  font-size: 11px;
  text-decoration: line-through;
  text-decoration-color: #ff4d4f;
}
</style>
