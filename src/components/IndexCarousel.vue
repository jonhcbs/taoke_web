<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { getCarouselList } from '@/api/zhe'
import { useSiteStore } from '@/stores/site'

/** 与 Flutter ZheCarousel 对齐 */
export interface ZheCarouselBanner {
  code?: string
  name?: string
  pic?: string
  get_url?: string
  date_time?: string
}

const router = useRouter()
const site = useSiteStore()
const list = ref<ZheCarouselBanner[]>([])
const loading = ref(false)

const slides = computed(() =>
  list.value.filter((item) => !!item.pic),
)

onMounted(async () => {
  loading.value = true
  try {
    if (!site.zheAppKey) {
      await site.loadZheKey()
    }
    const data: any = await getCarouselList()
    // Result 解包后结构：{ content: ZheCarousel[], status: 200 }
    if (Array.isArray(data?.content)) {
      list.value = data.content
    } else if (Array.isArray(data)) {
      list.value = data
    } else if (Array.isArray(data?.list)) {
      list.value = data.list
    } else {
      list.value = []
    }
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
})

function onClick(item: ZheCarouselBanner) {
  const name = item.name || '精选专题'
  const rawUrl = item.get_url || ''
  const appKey = site.zheAppKey || ''
  const apiUrl = rawUrl.replaceAll('{替换appkey}', appKey)
  router.push({
    path: '/topic',
    query: {
      name,
      url: apiUrl,
    },
  })
}
</script>

<template>
  <div class="carousel-wrap">
    <a-skeleton v-if="loading && !slides.length" active :paragraph="false" class="carousel-skeleton" />
    <a-carousel v-else-if="slides.length" autoplay :dots="true" effect="scrollx">
      <div v-for="(item, idx) in slides" :key="item.code || idx" class="slide" @click="onClick(item)">
        <img :src="item.pic" :alt="item.name || 'banner'" />
      </div>
    </a-carousel>
    <div v-else class="empty-banner">精选好物，每日上新</div>
  </div>
</template>

<style scoped lang="scss">
.carousel-wrap {
  border-radius: 12px;
  overflow: hidden;
  background: #f3f7ff;
  width: 100%;
}

.slide {
  cursor: pointer;
  outline: none;

  img {
    width: 100%;
    height: auto;
    aspect-ratio: 640 / 300;
    object-fit: contain;
    object-position: center;
    display: block;
    background: #f3f7ff;
  }
}

.carousel-skeleton,
.empty-banner {
  aspect-ratio: 640 / 300;
}

.empty-banner {
  display: grid;
  place-items: center;
  color: #8c8c8c;
  background: linear-gradient(120deg, #e6f4ff, #fff7e6);
}

:deep(.slick-slide) {
  height: auto;

  > div {
    height: auto;
  }
}
</style>
