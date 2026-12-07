<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { HeartOutlined } from '@ant-design/icons-vue'
import { getProductDetailAll, getSimilar } from '@/api/dtk'
import { addFavorite } from '@/api/favorites'
import GoodsCard from '@/components/GoodsCard.vue'
import { useDevice } from '@/hooks/useDevice'
import { useUserStore } from '@/stores/user'
import type { PrivilegeLink, Product } from '@/api/types'
import { copyText, formatPrice, formatSales, openExternal, splitImages } from '@/utils/format'
import { toastError, toastSuccess } from '@/utils/message'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const { isMobile, goodsColumns } = useDevice()

const goodsId = computed(() => decodeURIComponent(String(route.params.goodsId || '')))
const loading = ref(true)
const claiming = ref(false)
const copying = ref(false)
const faving = ref(false)
const product = ref<Product | null>(null)
const privilege = ref<PrivilegeLink | null>(null)
const similar = ref<Product[]>([])
const activeImg = ref(0)

const gallery = computed(() => {
  if (!product.value) return [] as string[]
  const imgs = splitImages(product.value.imgs)
  if (imgs.length) return imgs
  return product.value.mainPic ? [product.value.mainPic] : []
})

const currentImg = computed(() => gallery.value[activeImg.value] || gallery.value[0] || '')

const detailPics = computed(() => {
  if (!product.value) return [] as string[]
  const detail = splitImages(product.value.detailPics)
  if (detail.length) return detail
  return gallery.value
})

const shopTypeLabel = computed(() => (Number(product.value?.shopType) === 1 ? '天猫' : '淘宝'))
const couponConditions = computed(() => String((product.value as any)?.couponConditions || ''))
const discounts = computed(() => String((product.value as any)?.discounts || ''))

onMounted(load)

async function load() {
  loading.value = true
  try {
    const data: any = await getProductDetailAll(goodsId.value)
    const p = data?.detail || data?.goods || data?.product || data
    product.value = normalizeProduct(p, goodsId.value)
    privilege.value = data?.privilegeLink || data?.privilege || null

    const similarRaw = data?.similarList || data?.similar || []
    if (Array.isArray(similarRaw) && similarRaw.length) {
      similar.value = similarRaw.map((item: any) => normalizeProduct(item, String(item.goodsId || '')))
    } else {
      try {
        similar.value = await getSimilar({ id: goodsId.value, goodsId: goodsId.value, size: 10 })
      } catch {
        similar.value = []
      }
    }

    // 若聚合接口没带转链，再单独拉一次
    if (!privilege.value?.couponClickUrl && product.value.goodsId) {
      try {
        const { getPrivilegeLink } = await import('@/api/dtk')
        privilege.value = await getPrivilegeLink({ goodsId: product.value.goodsId })
      } catch {
        /* ignore */
      }
    }
  } catch {
    product.value = null
  } finally {
    loading.value = false
  }
}

function normalizeProduct(p: any, id: string): Product {
  return {
    goodsId: String(p?.goodsId || p?.goodsid || id),
    title: p?.title || '',
    dtitle: p?.dtitle || p?.title || '',
    mainPic: p?.mainPic || p?.mainpic || p?.pic || '',
    imgs: p?.imgs || '',
    detailPics: p?.detailPics || p?.detailpics || '',
    originalPrice: Number(p?.originalPrice ?? p?.originalprice ?? 0),
    actualPrice: Number(p?.actualPrice ?? p?.actualprice ?? 0),
    couponPrice: Number(p?.couponPrice ?? p?.couponprice ?? 0),
    monthSales: Number(p?.monthSales ?? p?.monthsales ?? 0),
    twoHoursSales: Number(p?.twoHoursSales ?? 0),
    dailySales: Number(p?.dailySales ?? 0),
    shopName: p?.shopName || p?.shopname || '',
    shopType: Number(p?.shopType ?? 0),
    shopLogo: p?.shopLogo || '',
    brandName: p?.brandName || '',
    couponLink: p?.couponLink || '',
    couponStartTime: p?.couponStartTime || '',
    couponEndTime: p?.couponEndTime || '',
    commissionRate: Number(p?.commissionRate ?? 0),
    cid: Number(p?.cid ?? 0),
    subcid: p?.subcid || [],
    desc: p?.desc || '',
    ...p,
  }
}

function formatDate(v?: string) {
  if (!v) return ''
  const d = new Date(v.replace(/-/g, '/'))
  if (Number.isNaN(d.getTime())) return v.slice(0, 10)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

async function onCoupon() {
  claiming.value = true
  try {
    let url =
      privilege.value?.couponClickUrl || privilege.value?.itemUrl || privilege.value?.shortUrl || ''
    // 无转链时再请求一次；禁止用商品 couponLink / itemLink 裸链兜底（防丢佣）
    if (!url && product.value?.goodsId) {
      try {
        const { getPrivilegeLink } = await import('@/api/dtk')
        privilege.value = await getPrivilegeLink({ goodsId: product.value.goodsId })
        url =
          privilege.value?.couponClickUrl ||
          privilege.value?.itemUrl ||
          privilege.value?.shortUrl ||
          ''
      } catch {
        /* 下面统一提示 */
      }
    }
    if (!url) {
      toastError('网络异常，请稍后再试')
      return
    }
    openExternal(String(url))
  } finally {
    claiming.value = false
  }
}

async function onCopyTpwd() {
  copying.value = true
  try {
    let pwd = privilege.value?.longTpwd || privilege.value?.tpwd || ''
    if (!pwd && product.value?.goodsId) {
      try {
        const { getPrivilegeLink } = await import('@/api/dtk')
        privilege.value = await getPrivilegeLink({ goodsId: product.value.goodsId })
        pwd = privilege.value?.longTpwd || privilege.value?.tpwd || ''
      } catch {
        /* 下面统一提示 */
      }
    }
    if (!pwd) {
      toastError('口令获取失败，请稍后再试')
      return
    }
    await copyText(String(pwd))
    toastSuccess('复制成功,打开淘宝APP领取优惠券')
  } finally {
    copying.value = false
  }
}

async function onCopyDesc() {
  if (!product.value?.desc) return
  await copyText(product.value.desc)
  toastSuccess('文案已复制')
}

async function fav() {
  if (!user.isLogin) {
    router.push({ path: '/login', query: { redirect: route.fullPath } })
    return
  }
  if (!product.value) return
  faving.value = true
  try {
    await addFavorite({
      productid: product.value.goodsId,
      productId: product.value.goodsId,
      goodsId: product.value.goodsId,
      type: '淘宝',
      endtime: product.value.couponEndTime,
      imageurl: product.value.mainPic,
      title: product.value.dtitle || product.value.title,
      amount: String(product.value.originalPrice),
      arrivalprice: String(product.value.actualPrice),
      mainPic: product.value.mainPic,
      actualPrice: product.value.actualPrice,
      originalPrice: product.value.originalPrice,
      couponPrice: product.value.couponPrice,
    })
    toastSuccess('已加入收藏')
  } finally {
    faving.value = false
  }
}
</script>

<template>
  <div v-if="loading" class="loading"><a-spin size="large" /></div>
  <a-empty v-else-if="!product" description="商品不存在或已下架">
    <a-button type="primary" @click="router.back()">返回</a-button>
  </a-empty>

  <div v-else class="goods-detail" :class="{ mobile: isMobile }">
    <div class="page-head">
      <a-button type="text" @click="router.back()">← 返回</a-button>
      <span class="crumb">商品详情</span>
    </div>

    <section class="hero">
      <div class="gallery">
        <div class="main-pic">
          <img v-if="currentImg" :src="currentImg" :alt="product.dtitle || product.title" />
          <div v-if="gallery.length" class="pager">{{ activeImg + 1 }} / {{ gallery.length }}</div>
        </div>
        <div v-if="gallery.length > 1" class="thumbs">
          <button
            v-for="(img, i) in gallery"
            :key="i"
            class="thumb"
            :class="{ active: i === activeImg }"
            @click="activeImg = i"
          >
            <img :src="img" alt="" />
          </button>
        </div>
      </div>

      <div class="info">
        <!-- 券后价 -->
        <div class="price-top">
          <div class="actual">
            <span class="label">券后</span>
            <em>¥</em>
            <strong>{{ formatPrice(product.actualPrice) }}</strong>
            <span v-if="discounts" class="zhe">{{ discounts }}折</span>
          </div>
        </div>

        <!-- 原价 + 销量 -->
        <div class="price-sub">
          <span class="origin">原价 ¥ {{ formatPrice(product.originalPrice) }}</span>
          <span class="sales">已售 {{ formatSales(product.monthSales) }}</span>
        </div>

        <!-- 标题 -->
        <h1 class="title">
          <span class="shop-type" :class="{ tmall: product.shopType === 1 }">{{ shopTypeLabel }}</span>
          {{ product.title || product.dtitle }}
        </h1>
        <div v-if="product.dtitle && product.dtitle !== product.title" class="dtitle">{{ product.dtitle }}</div>

        <!-- 满减 -->
        <div v-if="product.couponPrice" class="row-line">
          <span class="k">满减</span>
          <span class="coupon-chip">
            满{{ couponConditions || formatPrice(product.originalPrice) }}减{{ formatPrice(product.couponPrice) }}
          </span>
        </div>

        <!-- 大红券卡片 -->
        <button v-if="product.couponPrice" class="coupon-card" :disabled="claiming" @click="onCoupon">
          <div class="ticket">
            <div class="ticket-main">{{ formatPrice(product.couponPrice).replace(/\.00$/, '') }}元优惠券</div>
            <div class="ticket-sub">
              使用日期:{{ formatDate(product.couponStartTime) }} - {{ formatDate(product.couponEndTime) }}
            </div>
          </div>
          <div class="ticket-action">立即领券 &gt;</div>
        </button>

        <!-- 推荐理由 -->
        <div v-if="product.desc" class="reason">
          <span class="reason-label">推荐理由: </span>
          <span class="reason-text">{{ product.desc }}</span>
          <a class="copy-link" @click.prevent="onCopyDesc">复制文案</a>
        </div>

        <!-- 店铺 -->
        <div class="shop-box">
          <div class="shop-left">
            <a-avatar :src="product.shopLogo" :size="40">店</a-avatar>
            <span class="shop-name">{{ product.shopName || '店铺' }}</span>
          </div>
        </div>

        <!-- PC 操作 -->
        <div v-if="!isMobile" class="actions">
          <a-button class="fav-btn" size="large" :loading="faving" @click="fav">
            <HeartOutlined /> 收藏
          </a-button>
          <a-button type="primary" class="coupon-btn" size="large" :loading="claiming" @click="onCoupon">
            立即领券
          </a-button>
          <a-button class="tpwd-btn" size="large" :loading="copying" @click="onCopyTpwd">复制口令</a-button>
        </div>
      </div>
    </section>

    <!-- 宝贝详情 -->
    <section class="block">
      <div class="block-title">宝贝详情</div>
      <p v-if="product.desc" class="desc">{{ product.desc }}</p>
      <div class="detail-imgs">
        <img v-for="(img, i) in detailPics" :key="i" :src="img" alt="" loading="lazy" />
      </div>
    </section>

    <!-- 猜你喜欢 -->
    <section v-if="similar.length" class="block">
      <div class="block-title">猜你喜欢</div>
      <div class="similar-grid" :style="{ gridTemplateColumns: `repeat(${Math.min(goodsColumns, 4)}, 1fr)` }">
        <GoodsCard v-for="item in similar" :key="item.goodsId" :item="item" />
      </div>
    </section>

    <!-- 手机底栏：收藏 + 立即领券 + 复制口令 -->
    <div v-if="isMobile" class="mobile-bar">
      <button class="icon-btn" @click="fav">
        <HeartOutlined />
        <span>收藏</span>
      </button>
      <a-button type="primary" class="coupon-btn" :loading="claiming" @click="onCoupon">立即领券</a-button>
      <a-button class="tpwd-btn" :loading="copying" @click="onCopyTpwd">复制口令</a-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.loading {
  padding: 80px;
  text-align: center;
}

.goods-detail {
  max-width: 1100px;
  margin: 0 auto;
  padding-bottom: 24px;

  &.mobile {
    /* 操作栏 + 底部 Tab，避免内容被挡住 */
    padding-bottom: calc(64px + 56px + env(safe-area-inset-bottom, 0px));
  }
}

.page-head {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.crumb {
  color: #8c8c8c;
  font-size: 13px;
}

.hero {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 28px;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}

.gallery {
  min-width: 0;
}

.main-pic {
  position: relative;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
  background: #f5f5f5;
  border: 1px solid #f0f0f0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.pager {
  position: absolute;
  right: 12px;
  bottom: 12px;
  background: rgba(0, 0, 0, 0.35);
  color: #fff;
  font-size: 12px;
  padding: 4px 10px;
  border-radius: 4px;
}

.thumbs {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
}

.thumb {
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  cursor: pointer;

  &.active {
    border-color: #fc364a;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.price-top .actual {
  display: flex;
  align-items: baseline;
  gap: 2px;
  color: #fc364a;

  .label {
    font-size: 13px;
    margin-right: 6px;
  }
  em {
    font-style: normal;
    font-size: 16px;
    font-weight: 700;
  }
  strong {
    font-size: 34px;
    font-weight: 800;
    line-height: 1;
  }
  .zhe {
    margin-left: 8px;
    font-size: 12px;
    background: #fff1f0;
    border: 1px solid #ffccc7;
    border-radius: 4px;
    padding: 2px 6px;
    color: #cf1322;
  }
}

.price-sub {
  margin-top: 8px;
  display: flex;
  justify-content: space-between;
  color: #8c8c8c;
  font-size: 13px;

  .origin {
    text-decoration: line-through;
  }
}

.title {
  margin: 14px 0 0;
  font-size: 15px;
  line-height: 1.5;
  font-weight: 600;
  color: #1f1f1f;
}

.shop-type {
  display: inline-block;
  margin-right: 6px;
  padding: 1px 6px;
  border-radius: 3px;
  font-size: 11px;
  color: #fff;
  background: #ff6a00;
  vertical-align: middle;

  &.tmall {
    background: #e6162d;
  }
}

.dtitle {
  margin-top: 6px;
  color: #8c8c8c;
  font-size: 13px;
}

.row-line {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 12px;

  .k {
    width: 36px;
    color: #8c8c8c;
    font-size: 12px;
  }
}

.coupon-chip {
  display: inline-block;
  background: #ff4d4f;
  color: #fff;
  font-size: 12px;
  padding: 2px 10px;
  border-radius: 4px;
}

.coupon-card {
  margin-top: 14px;
  width: 100%;
  border: 0;
  border-radius: 8px;
  background: #fc364a;
  color: #fff;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  text-align: left;

  &:disabled {
    opacity: 0.7;
  }
}

.ticket {
  flex: 1;
  background: #ffedc7;
  color: #913d09;
  border-radius: 6px;
  padding: 12px;
  position: relative;
  text-align: center;
}

.ticket-main {
  font-size: 16px;
  font-weight: 700;
}

.ticket-sub {
  margin-top: 8px;
  font-size: 12px;
  color: #666;
}

.ticket-action {
  flex: 0 0 auto;
  font-size: 16px;
  font-weight: 600;
  padding-right: 8px;
  white-space: nowrap;
}

.reason {
  margin-top: 14px;
  font-size: 13px;
  line-height: 1.6;
}

.reason-label {
  font-weight: 700;
  color: #262626;
}

.reason-text {
  color: #8c8c8c;
}

.copy-link {
  margin-left: 6px;
  color: #eb2f96;
  cursor: pointer;
}

.shop-box {
  margin-top: 16px;
  padding: 12px 0;
  border-top: 1px solid #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.shop-left {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.shop-name {
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  margin-top: auto;
  padding-top: 20px;
  display: flex;
  gap: 12px;
}

.fav-btn {
  height: 48px;
}

.coupon-btn {
  flex: 1;
  height: 48px;
  background: #fc364a !important;
  border-color: #fc364a !important;
  font-size: 16px;
}

.tpwd-btn {
  flex: 1;
  height: 48px;
  color: #fc364a !important;
  border-color: #fc364a !important;
  font-size: 16px;
}

.block {
  margin-top: 16px;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
}

.block-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid #fc364a;
}

.desc {
  margin: 0 0 12px;
  color: #595959;
  font-size: 13px;
  line-height: 1.6;
}

.detail-imgs {
  margin: 0 auto;
  max-width: 750px;

  img {
    width: 100%;
    display: block;
  }
}

.similar-grid {
  display: grid;
  gap: 12px;
}

.mobile-bar {
  position: fixed;
  left: 0;
  right: 0;
  /* 抬到底部 Tab 上方，避免挡住「立即领券 / 复制口令」，同时保留 9.9包邮 等导航 */
  bottom: calc(56px + env(safe-area-inset-bottom, 0px));
  z-index: 120;
  display: grid;
  grid-template-columns: 56px 1fr 1fr;
  gap: 10px;
  align-items: center;
  padding: 8px 12px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.04);
}

.icon-btn {
  border: 0;
  background: transparent;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  color: #595959;
  font-size: 11px;
  min-height: 44px;
}

@media (max-width: 899px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 12px;
  }

  .actions {
    display: none;
  }

  .ticket-action {
    font-size: 14px;
  }
}

@media (min-width: 900px) and (max-width: 1100px) {
  .hero {
    grid-template-columns: 360px 1fr;
  }
}
</style>
