<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { useDevice } from '@/hooks/useDevice'
import { useSiteStore } from '@/stores/site'
import { mapZheProduct, toZheProxyUrl } from '@/utils/zhe'
import { claimCouponAndOpen, getTaoId, saveZheProduct } from '@/utils/zhe-coupon'
import { formatSales } from '@/utils/format'
import { toastError } from '@/utils/message'
import type { Product } from '@/api/types'

const route = useRoute()
const router = useRouter()
const site = useSiteStore()
const { goodsColumns } = useDevice()

const title = computed(() => (route.query.name as string) || '专题商品')
const list = ref<Product[]>([])
const loading = ref(false)
const finished = ref(false)
const page = ref(1)
const claimingId = ref('')
const sentinel = ref<HTMLElement | null>(null)
const showLoadingUi = ref(false)
let observer: IntersectionObserver | null = null
let uiTimer: ReturnType<typeof setTimeout> | null = null
let fetchTimer: ReturnType<typeof setTimeout> | null = null
let pending = false

const footerLoading = computed(() => showLoadingUi.value || loading.value)

function clearTimers() {
  if (uiTimer) {
    clearTimeout(uiTimer)
    uiTimer = null
  }
  if (fetchTimer) {
    clearTimeout(fetchTimer)
    fetchTimer = null
  }
}

function resetPending() {
  pending = false
  clearTimers()
  if (!loading.value) showLoadingUi.value = false
}

function tryLoadMore() {
  if (loading.value || finished.value || !list.value.length || pending) return
  pending = true

  uiTimer = setTimeout(() => {
    uiTimer = null
    if (finished.value) {
      resetPending()
      return
    }
    showLoadingUi.value = true
  }, 1000)

  fetchTimer = setTimeout(() => {
    fetchTimer = null
    if (finished.value) {
      resetPending()
      return
    }
    showLoadingUi.value = true
    load(false)
  }, 2000)
}

function setupObserver() {
  observer?.disconnect()
  if (!sentinel.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) tryLoadMore()
    },
    { root: null, rootMargin: '120px 0px', threshold: 0 },
  )
  observer.observe(sentinel.value)
}

const baseApiUrl = computed(() => {
  let url = (route.query.url as string) || ''
  if (!url) return ''
  if (!site.zheAppKey) return url
  return url.replaceAll('{替换appkey}', site.zheAppKey)
})

onMounted(async () => {
  if (!site.zheAppKey) await site.loadZheKey()
  await load(true)
  setupObserver()
})

onBeforeUnmount(() => {
  resetPending()
  observer?.disconnect()
  observer = null
})

watch(sentinel, setupObserver)

watch(
  () => [route.query.url, site.zheAppKey],
  () => load(true),
)

watch(loading, (v) => {
  if (!v) {
    pending = false
    clearTimers()
    showLoadingUi.value = false
  }
})

watch(finished, (v) => {
  if (v) resetPending()
})

function buildPageUrl(pageNo: number) {
  const raw = baseApiUrl.value
  if (!raw) return ''
  try {
    const u = new URL(raw)
    u.searchParams.set('page', String(pageNo))
    if (!u.searchParams.get('page_size')) u.searchParams.set('page_size', '20')
    if (site.zheAppKey) u.searchParams.set('appkey', site.zheAppKey)
    // 全网搜索等接口强制需要 sid / pid
    if (site.zheSid) u.searchParams.set('sid', site.zheSid)
    if (site.zhePid) u.searchParams.set('pid', site.zhePid)
    return toZheProxyUrl(u.toString())
  } catch {
    return toZheProxyUrl(raw)
  }
}

async function load(reset = false) {
  if (!baseApiUrl.value) {
    toastError('专题链接无效')
    return
  }
  const needAuthParams = /api_quanwang|10003/i.test(baseApiUrl.value)
  if (needAuthParams && (!site.zheSid || !site.zhePid)) {
    toastError('全网搜索需在后台配置折淘客 sid 和 pid（淘客推广位 mm_xxx_xxx_xxx）')
    return
  }
  if (loading.value) return
  if (reset) {
    page.value = 1
    finished.value = false
    list.value = []
  }
  loading.value = true
  try {
    const url = buildPageUrl(page.value)
    const { data } = await axios.get(url, { timeout: 20000 })
    // 折淘客部分接口（如 10003）可能返回 HTML 404
    if (typeof data === 'string' && data.includes('<html')) {
      toastError('专题接口暂不可用')
      finished.value = true
      return
    }
    if (typeof data?.content === 'string') {
      toastError(data.content)
      finished.value = true
      return
    }
    const rows = Array.isArray(data?.content)
      ? data.content
      : Array.isArray(data?.list)
        ? data.list
        : Array.isArray(data)
          ? data
          : []
    const mapped = rows.map((p: any, i: number) => mapZheProduct(p, i))
    if (!mapped.length) {
      finished.value = true
    } else {
      list.value = reset ? mapped : [...list.value, ...mapped]
      page.value += 1
      if (mapped.length < 20) finished.value = true
    }
  } catch {
    if (reset) toastError('专题商品加载失败')
    finished.value = true
  } finally {
    loading.value = false
  }
}

function openDetail(item: Product) {
  const id = getTaoId(item)
  if (!id) {
    toastError('商品ID为空')
    return
  }
  saveZheProduct(item)
  router.push(`/zhe-goods/${encodeURIComponent(id)}`)
}

async function onClaim(item: Product, e: Event) {
  e.stopPropagation()
  const id = getTaoId(item)
  claimingId.value = id
  try {
    await claimCouponAndOpen(item)
  } finally {
    claimingId.value = ''
  }
}
</script>

<template>
  <div>
    <a-page-header :title="title" @back="$router.back()" />
    <div class="grid" :style="{ gridTemplateColumns: `repeat(${goodsColumns}, 1fr)` }">
      <div v-for="(item, idx) in list" :key="`${item.goodsId}-${idx}`" class="card">
        <!-- 主图进详情 -->
        <div class="cover-wrap" @click="openDetail(item)">
          <img v-if="item.mainPic" :src="item.mainPic" :alt="item.title" loading="lazy" />
        </div>
        <div class="body">
          <div class="name" @click="openDetail(item)">{{ item.dtitle || item.title }}</div>
          <div class="tags">
            <span class="tag green">包邮</span>
            <span v-if="item.couponPrice" class="tag red">优惠券{{ item.couponPrice }}元</span>
          </div>
          <div class="price-row" @click="openDetail(item)">
            <span v-if="item.originalPrice" class="origin">{{ item.originalPrice }}</span>
            <span class="price">{{ item.actualPrice }}</span>
          </div>
          <div class="sales">已售{{ formatSales(item.monthSales) }}</div>
          <!-- 领券直接转链下单 -->
          <button
            class="claim-btn"
            :disabled="claimingId === String(item.goodsId)"
            @click="onClaim(item, $event)"
          >
            {{ claimingId === String(item.goodsId) ? '跳转中…' : '领券' }}
          </button>
        </div>
      </div>
    </div>
    <div class="footer">
      <div v-if="footerLoading" class="loading-row">
        <a-spin size="small" />
        <span>加载中…</span>
      </div>
      <a-button v-else-if="!finished && list.length" type="link" @click="tryLoadMore">
        加载更多
      </a-button>
      <span v-else-if="finished && list.length" class="done">没有更多了</span>
      <div ref="sentinel" class="sentinel" aria-hidden="true" />
    </div>
    <a-empty v-if="!loading && !list.length" description="暂无专题商品" />
  </div>
</template>

<style scoped lang="scss">
.grid {
  display: grid;
  gap: 12px;
}
.card {
  background: #fff;
  border-radius: 10px;
  overflow: hidden;
}
.cover-wrap {
  aspect-ratio: 1;
  background: #f5f5f5;
  cursor: pointer;
  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    display: block;
  }
}
.body {
  padding: 8px 10px 12px;
}
.name {
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
}
.tag {
  font-size: 12px;
  color: #fff;
  padding: 2px 6px;
  &.green {
    background: #52c41a;
  }
  &.red {
    background: #ff4d4f;
  }
}
.price-row {
  margin-top: 6px;
  display: flex;
  align-items: baseline;
  gap: 6px;
  cursor: pointer;
}
.origin {
  color: #bfbfbf;
  text-decoration: line-through;
  font-size: 13px;
}
.price {
  color: #ff4d4f;
  font-size: 16px;
  font-weight: 700;
}
.sales {
  margin-top: 4px;
  color: #8c8c8c;
  font-size: 12px;
}
.claim-btn {
  margin-top: 8px;
  width: 100%;
  min-height: 36px;
  border: 2px solid #eb2f96;
  background: #fff;
  color: #eb2f96;
  font-size: 14px;
  font-weight: 600;
  border-radius: 4px;
  cursor: pointer;
  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
  &:hover:not(:disabled) {
    background: #fff0f6;
  }
}
.footer {
  padding: 20px 0;
  text-align: center;
  color: #8c8c8c;
  position: relative;
}
.loading-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #8c8c8c;
  font-size: 14px;
}
.sentinel {
  height: 1px;
  width: 100%;
}
</style>
