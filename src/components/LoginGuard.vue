<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

defineProps<{ tip?: string }>()
const user = useUserStore()
const router = useRouter()
</script>

<template>
  <div v-if="!user.isLogin" class="login-guard">
    <a-empty :description="tip || '请先登录查看更多内容'">
      <a-button type="primary" @click="router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath } })">
        登录 / 注册
      </a-button>
    </a-empty>
  </div>
  <slot v-else />
</template>

<style scoped>
.login-guard {
  padding: 48px 16px;
  background: #fff;
  border-radius: 12px;
}
</style>
