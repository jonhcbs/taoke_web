<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GoodsWaterfall from '@/components/GoodsWaterfall.vue'
import { getHotSearchWords, getSearchWords, superSearch } from '@/api/dtk'
import type { HotWord, Product } from '@/api/types'
import { toastError } from '@/utils/message'

const route = useRoute()
const router = useRouter()
const keyword = ref((route.query.q as string) || '')
const hotWords = ref<HotWord[]>([])
const suggests = ref<HotWord[]>([])
const list = ref<Product[]>([])
const loading = ref(false)
const page = ref(1)
const finished = ref(false)

onMounted(async () => {
  try {
    hotWords.value = await getHotSearchWords()
  } catch {
    hotWords.value = []
  }
  if (keyword.value) doSearch(true)
})

async function onSuggest() {
  if (!keyword.value) {
    suggests.value = []
    return
  }
  try {
    suggests.value = await getSearchWords({ keys: keyword.value, keyWords: keyword.value })
  } catch {
    suggests.value = []
  }
}

async function doSearch(reset = true) {
  if (!keyword.value.trim()) {
    toastError('请输入关键词')
    return
  }
  router.replace({ query: { ...route.query, q: keyword.value } })
  if (reset) {
    page.value = 1
    finished.value = false
    list.value = []
  }
  loading.value = true
  try {
    const rows = await superSearch({
      pageId: page.value,
      pageSize: 20,
      keyWords: keyword.value,
      type: route.query.type === 'pdd' ? 1 : 0,
    })
    if (!rows.length) finished.value = true
    else {
      list.value = reset ? rows : [...list.value, ...rows]
      page.value += 1
      if (rows.length < 20) finished.value = true
    }
    suggests.value = []
  } finally {
    loading.value = false
  }
}

function pickWord(w: HotWord) {
  keyword.value = w.words || w.word || String((w as any).hotWord || '')
  doSearch(true)
}
</script>

<template>
  <div class="search-page">
    <div class="search-bar">
      <a-input-search
        v-model:value="keyword"
        placeholder="搜索天猫/淘宝优惠"
        enter-button="搜索"
        size="large"
        allow-clear
        @search="doSearch(true)"
        @change="onSuggest"
      />
    </div>

    <div v-if="suggests.length" class="panel">
      <div v-for="(s, i) in suggests" :key="i" class="suggest" @click="pickWord(s)">
        {{ s.words || s.word || JSON.stringify(s) }}
      </div>
    </div>

    <div v-if="!list.length" class="panel">
      <div class="label">热门搜索</div>
      <div class="tags">
        <a-tag v-for="(w, i) in hotWords" :key="i" color="blue" @click="pickWord(w)">
          {{ w.words || w.word || (w as any).hotWord || '热词' }}
        </a-tag>
      </div>
    </div>

    <GoodsWaterfall
      v-if="list.length || loading"
      :list="list"
      :loading="loading"
      :finished="finished"
      @load-more="doSearch(false)"
    />
  </div>
</template>

<style scoped lang="scss">
.search-bar {
  margin-bottom: 12px;
}
.panel {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
}
.label {
  font-weight: 600;
  margin-bottom: 8px;
}
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  .ant-tag {
    cursor: pointer;
  }
}
.suggest {
  padding: 10px 4px;
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
}
</style>
