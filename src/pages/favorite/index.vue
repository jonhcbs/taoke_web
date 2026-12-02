<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import LoginGuard from '@/components/LoginGuard.vue'
import { listFavorites, removeFavorite } from '@/api/favorites'
import type { FavoriteItem } from '@/api/types'
import { formatPrice } from '@/utils/format'
import { toastSuccess } from '@/utils/message'

const router = useRouter()
const list = ref<FavoriteItem[]>([])
const loading = ref(false)

onMounted(load)

async function load() {
  loading.value = true
  try {
    const data: any = await listFavorites({ page: 0, pageSize: 50 })
    list.value = data?.content || data?.list || (Array.isArray(data) ? data : [])
  } finally {
    loading.value = false
  }
}

async function remove(item: FavoriteItem) {
  await removeFavorite(item.id as any)
  toastSuccess('已取消收藏')
  load()
}

function open(item: FavoriteItem) {
  const id = item.goodsId || item.productId
  if (id) router.push(`/goods/${encodeURIComponent(String(id))}`)
}
</script>

<template>
  <LoginGuard>
    <div class="fav-page">
      <div class="title">我的收藏</div>
      <a-spin :spinning="loading">
        <a-empty v-if="!list.length" description="还没有收藏商品" />
        <div v-else class="list">
          <div v-for="item in list" :key="item.id" class="item" @click="open(item)">
            <img :src="item.mainPic" alt="" />
            <div class="meta">
              <div class="name">{{ item.title }}</div>
              <div class="price">¥{{ formatPrice(item.actualPrice) }}</div>
            </div>
            <a-button danger type="link" @click.stop="remove(item)">删除</a-button>
          </div>
        </div>
      </a-spin>
    </div>
  </LoginGuard>
</template>

<style scoped lang="scss">
.title {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 12px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.item {
  display: flex;
  gap: 12px;
  align-items: center;
  background: #fff;
  border-radius: 12px;
  padding: 10px;
  cursor: pointer;
  img {
    width: 72px;
    height: 72px;
    border-radius: 8px;
    object-fit: cover;
  }
  .meta {
    flex: 1;
    min-width: 0;
  }
  .name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .price {
    color: #ff4d4f;
    margin-top: 6px;
    font-weight: 700;
  }
}
</style>
