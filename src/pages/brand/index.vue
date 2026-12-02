<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { getBrandList } from '@/api/dtk'
import { useCategoryStore } from '@/stores/category'
import type { BrandItem } from '@/api/types'

const router = useRouter()
const categoryStore = useCategoryStore()
const activeCid = ref<string | number>('')
const list = ref<BrandItem[]>([])
const loading = ref(false)

async function loadBrands() {
  if (!activeCid.value) {
    list.value = []
    return
  }
  loading.value = true
  try {
    list.value = await getBrandList({
      pageId: 1,
      pageSize: 50,
      cid: activeCid.value,
    })
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await categoryStore.loadCategories()
  if (categoryStore.categorys.length) {
    activeCid.value = categoryStore.categorys[0].cid
  }
})

watch(activeCid, () => loadBrands())
</script>

<template>
  <div>
    <div class="title">精选品牌</div>
    <div class="tabs" v-if="categoryStore.categorys.length">
      <button
        v-for="item in categoryStore.categorys"
        :key="item.cid"
        class="tab"
        :class="{ active: String(item.cid) === String(activeCid) }"
        @click="activeCid = item.cid"
      >
        {{ item.cname }}
      </button>
    </div>
    <a-spin :spinning="loading">
      <div class="grid">
        <div
          v-for="(item, idx) in list"
          :key="item.brandId || idx"
          class="card"
          @click="router.push(`/brand/${item.brandId || idx}`)"
        >
          <img v-if="item.brandLogo" :src="item.brandLogo" alt="" />
          <div class="name">{{ item.brandName || '品牌' }}</div>
          <div class="desc">{{ item.brandFeatures || '精选好货' }}</div>
        </div>
      </div>
      <a-empty v-if="!loading && !list.length" />
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 12px;
}
.tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  margin-bottom: 12px;
  padding-bottom: 4px;
  -webkit-overflow-scrolling: touch;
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
    background: #ff5000;
    color: #fff;
  }
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
.card {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  cursor: pointer;
  img {
    width: 48px;
    height: 48px;
    object-fit: contain;
  }
  .name {
    margin-top: 8px;
    font-weight: 600;
  }
  .desc {
    color: #8c8c8c;
    font-size: 12px;
    margin-top: 4px;
  }
}
</style>
