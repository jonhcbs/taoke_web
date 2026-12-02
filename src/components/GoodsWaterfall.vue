<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useDevice } from '@/hooks/useDevice'
import type { Product } from '@/api/types'
import GoodsCard from './GoodsCard.vue'

const props = defineProps<{
  list: Product[]
  loading?: boolean
  finished?: boolean
}>()

const emit = defineEmits<{ loadMore: [] }>()
const { goodsColumns } = useDevice()
const sentinel = ref<HTMLElement | null>(null)
/** 提前展示「加载中」，避免接口太快看不到效果 */
const showLoadingUi = ref(false)

let observer: IntersectionObserver | null = null
let uiTimer: ReturnType<typeof setTimeout> | null = null
let fetchTimer: ReturnType<typeof setTimeout> | null = null
let pending = false

const footerLoading = computed(() => showLoadingUi.value || !!props.loading)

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
  if (!props.loading) showLoadingUi.value = false
}

function tryLoad() {
  if (props.loading || props.finished || pending) return
  pending = true

  // 1s 后显示「加载中」
  uiTimer = setTimeout(() => {
    uiTimer = null
    if (props.finished) {
      resetPending()
      return
    }
    showLoadingUi.value = true
  }, 1000)

  // 再过 1s（共 2s）才真正请求
  fetchTimer = setTimeout(() => {
    fetchTimer = null
    if (props.finished) {
      resetPending()
      return
    }
    showLoadingUi.value = true
    emit('loadMore')
  }, 2000)
}

function setupObserver() {
  observer?.disconnect()
  if (!sentinel.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) tryLoad()
    },
    { root: null, rootMargin: '120px 0px', threshold: 0 },
  )
  observer.observe(sentinel.value)
}

onMounted(setupObserver)
watch(sentinel, setupObserver)

watch(
  () => props.loading,
  (v) => {
    if (!v) {
      // 请求结束，收起 loading（若已到底则由 finished 文案接管）
      pending = false
      clearTimers()
      showLoadingUi.value = false
    }
  },
)

watch(
  () => props.finished,
  (v) => {
    if (v) resetPending()
  },
)

onBeforeUnmount(() => {
  resetPending()
  observer?.disconnect()
  observer = null
})
</script>

<template>
  <div>
    <div class="waterfall" :style="{ gridTemplateColumns: `repeat(${goodsColumns}, 1fr)` }">
      <GoodsCard v-for="(item, idx) in list" :key="`${item.goodsId}-${idx}`" :item="item" />
    </div>
    <div class="list-footer">
      <div v-if="footerLoading" class="loading-row">
        <a-spin size="small" />
        <span>加载中…</span>
      </div>
      <a-button
        v-else-if="!finished"
        type="link"
        @click="tryLoad"
      >
        加载更多
      </a-button>
      <span v-else class="done">没有更多了</span>
      <div ref="sentinel" class="sentinel" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.waterfall {
  display: grid;
  gap: 12px;
}

.list-footer {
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
