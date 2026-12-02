<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const user = useUserStore()

async function logout() {
  await user.doLogout()
  router.replace('/login')
}
</script>

<template>
  <div class="setting-page">
    <a-page-header title="设置" @back="$router.back()" />
    <a-card :bordered="false">
      <a-list item-layout="horizontal">
        <a-list-item style="cursor: pointer" @click="router.push('/setting/profile')">
          <a-list-item-meta title="编辑资料" description="昵称 / 城市 / 职业 / 头像 / 简介" />
        </a-list-item>
        <a-list-item style="cursor: pointer" @click="router.push('/order')">
          <a-list-item-meta title="我的订单" />
        </a-list-item>
        <a-list-item style="cursor: pointer" @click="router.push('/fav')">
          <a-list-item-meta title="我的收藏" />
        </a-list-item>
        <a-list-item style="cursor: pointer" @click="router.push('/report')">
          <a-list-item-meta title="意见反馈 / 举报" />
        </a-list-item>
      </a-list>
      <a-button danger block style="margin-top: 16px" @click="logout">退出登录</a-button>
    </a-card>
  </div>
</template>
