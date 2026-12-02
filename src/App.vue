<script setup lang="ts">
import { theme } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()
</script>

<template>
  <a-config-provider
    :locale="zhCN"
    :theme="{
      algorithm: theme.defaultAlgorithm,
      token: { colorPrimary: appStore.primaryColor, borderRadius: 8 },
    }"
  >
    <router-view />
  </a-config-provider>
</template>
