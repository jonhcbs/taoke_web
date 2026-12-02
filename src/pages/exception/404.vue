<script setup lang="ts">
import { useRouter } from 'vue-router'
const router = useRouter()
</script>

<template>
  <div class="wrap">
    <a-result status="404" title="404" sub-title="页面不存在或已被移除">
      <template #extra>
        <a-button type="primary" @click="router.push('/home')">返回首页</a-button>
      </template>
    </a-result>
  </div>
</template>

<style scoped>
.wrap {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #f5f5f5;
}
</style>
