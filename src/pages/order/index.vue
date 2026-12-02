<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import LoginGuard from '@/components/LoginGuard.vue'
import { listAppOrders } from '@/api/order'
import type { OrderItem } from '@/api/types'
import { useUserStore } from '@/stores/user'

const user = useUserStore()
const list = ref<OrderItem[]>([])
const loading = ref(false)

const hasChannel = computed(() => !!String(user.user?.relationId || '').trim())

onMounted(async () => {
  if (!hasChannel.value) return
  loading.value = true
  try {
    const data: any = await listAppOrders({ page: 0, pageSize: 50 })
    list.value = data?.content || data?.list || (Array.isArray(data) ? data : [])
  } catch {
    list.value = []
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <LoginGuard>
    <div>
      <div class="title">我的订单</div>
      <a-spin :spinning="loading">
        <a-empty
          v-if="!hasChannel"
          description="暂无订单数据（绑定淘宝渠道后可同步佣金订单）"
        />
        <a-empty v-else-if="!list.length" description="暂无订单" />
        <div v-for="item in list" :key="item.id || item.orderId" class="order">
          <img v-if="item.pic || item.itemImg" :src="item.pic || item.itemImg" alt="" />
          <div class="meta">
            <div class="name">{{ item.title || item.itemTitle || item.orderId || '订单' }}</div>
            <div class="sub">状态：{{ item.status ?? item.tkStatus ?? '-' }} · {{ item.createTime || item.tbPaidTime || '' }}</div>
            <div class="price" v-if="item.price || item.alipayTotalPrice">
              ¥{{ item.price || item.alipayTotalPrice }}
            </div>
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
.order {
  display: flex;
  gap: 12px;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
  img {
    width: 72px;
    height: 72px;
    border-radius: 8px;
    object-fit: cover;
  }
  .meta {
    flex: 1;
  }
  .name {
    font-weight: 600;
  }
  .sub {
    color: #8c8c8c;
    margin-top: 4px;
    font-size: 12px;
  }
  .price {
    margin-top: 6px;
    color: #ff4d4f;
    font-weight: 700;
  }
}
</style>
