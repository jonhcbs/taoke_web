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
    <a-skeleton v-if="loading && !slides.length" active :paragraph="false" style="height: 160px" />
    <a-carousel v-else-if="slides.length" autoplay :dots="true" effect="scrollx">
      <div v-for="(item, idx) in slides" :key="item.code || idx" class="slide" @click="onClick(item)">
        <img :src="item.pic" :alt="item.name || 'banner'" loading="lazy" />
        <div v-if="item.name" class="caption">{{ item.name }}</div>
      </div>
    </a-carousel>
    <div v-else class="empty-banner">精选好物，每日上新</div>
  </div>
</template>

<style scoped lang="scss">
.carousel-wrap {
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  aspect-ratio: 2.53 / 1;
}

.slide {
  position: relative;
  width: 100%;
  height: 100%;
  cursor: pointer;
  outline: none;

  img {
    width: 100%;
    height: 100%;
    min-height: 140px;
    object-fit: cover;
    display: block;
  }
}

.caption {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 8px 12px;
  font-size: 13px;
  color: #fff;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.45));
}

:deep(.slick-slide) {
  height: auto;

  > div {
    height: 100%;
  }
}

:deep(.slick-list),
:deep(.slick-track) {
  height: 100%;
}

.carousel-wrap :deep(.ant-carousel),
.carousel-wrap :deep(.slick-slider) {
  height: 100%;
}

.empty-banner {
  height: 100%;
  min-height: 140px;
  display: grid;
  place-items: center;
  color: #8c8c8c;
  background: linear-gradient(120deg, #e6f4ff, #fff7e6);
}

@media (min-width: 768px) {
  .carousel-wrap {
    min-height: 220px;
  }
}
</style>
