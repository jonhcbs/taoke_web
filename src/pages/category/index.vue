<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getGoods } from '@/api/dtk'
import { useCategoryStore } from '@/stores/category'
import { useDevice } from '@/hooks/useDevice'
import { useInfiniteList } from '@/hooks/useInfiniteList'
import type { Product } from '@/api/types'

const router = useRouter()
const categoryStore = useCategoryStore()
const { isMobile } = useDevice()
const activeCid = ref<string | number>('')

const current = computed(() => categoryStore.categorys.find((c) => String(c.cid) === String(activeCid.value)))

const { list, loading, finished, loadMore, refresh } = useInfiniteList<Product>(async (page, pageSize) => {
  if (!activeCid.value) return []
  return getGoods({ pageId: page, pageSize, cids: activeCid.value })
}, 20)

onMounted(async () => {
  await categoryStore.loadCategories()
  if (categoryStore.categorys.length) {
    activeCid.value = categoryStore.categorys[0].cid
  }
})

watch(activeCid, () => refresh())
</script>

<template>
  <div class="cate-page" :class="{ mobile: isMobile }">
    <aside class="cate-side">
      <button
        v-for="item in categoryStore.categorys"
        :key="item.cid"
        class="cate-item"
        :class="{ active: String(item.cid) === String(activeCid) }"
        @click="activeCid = item.cid"
      >
        {{ item.cname }}
      </button>
    </aside>

    <section class="cate-main">
      <div class="sub-row" v-if="current?.subcategories?.length">
        <a-tag
          v-for="sub in current.subcategories"
          :key="sub.cid || sub.cname"
          class="sub-tag"
          @click="router.push(`/cates/${sub.cid || activeCid}`)"
        >
          {{ sub.cname || (sub as any).subcname || '子分类' }}
        </a-tag>
      </div>
      <GoodsWaterfall :list="list" :loading="loading" :finished="finished" @load-more="loadMore()" />
    </section>
  </div>
</template>

<style scoped lang="scss">
.cate-page {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 12px;
  min-height: 60vh;

  &.mobile {
    grid-template-columns: 88px 1fr;
  }
}

.cate-side {
  background: #fff;
  border-radius: 12px;
  overflow: auto;
  max-height: calc(100vh - 140px);
  position: sticky;
  top: 68px;
}

.cate-item {
  width: 100%;
  border: 0;
  background: transparent;
  text-align: left;
  padding: 14px 12px;
  color: #595959;
  cursor: pointer;
  border-left: 3px solid transparent;

  &.active {
    background: #e6f4ff;
    color: #1677ff;
    border-left-color: #1677ff;
    font-weight: 600;
  }
}

.cate-main {
  min-width: 0;
}

.sub-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.sub-tag {
  cursor: pointer;
}
</style>
