<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useSiteStore } from '@/stores/site'
import type { LoginParams } from '@/api/types'

const router = useRouter()
const route = useRoute()
const user = useUserStore()
const site = useSiteStore()
const loading = ref(false)
const form = reactive<LoginParams>({
  loginType: 'email',
  loginNumber: '',
  password: '',
})

const accountLabel = computed(() => (form.loginType === 'email' ? '邮箱' : '账号'))
const accountPlaceholder = computed(() =>
  form.loginType === 'email' ? '请输入邮箱' : '请输入账号',
)
const accountRules = computed(() => {
  const rules: any[] = [{ required: true, message: `请输入${accountLabel.value}` }]
  if (form.loginType === 'email') {
    rules.push({ type: 'email', message: '邮箱格式不正确' })
  }
  return rules
})

async function submit() {
  if (!form.loginNumber || !form.password) return
  loading.value = true
  try {
    await user.login({ ...form })
    const redirect = (route.query.redirect as string) || '/profile'
    router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="card">
      <div class="brand">{{ site.appName }}</div>
      <h2>欢迎登录</h2>
      <a-tabs v-model:activeKey="form.loginType">
        <a-tab-pane key="email" tab="邮箱登录" />
        <a-tab-pane key="account" tab="账号登录" />
      </a-tabs>
      <a-form :model="form" layout="vertical" @finish="submit">
        <a-form-item :label="accountLabel" name="loginNumber" :rules="accountRules">
          <a-input
            v-model:value="form.loginNumber"
            size="large"
            :placeholder="accountPlaceholder"
            allow-clear
          />
        </a-form-item>
        <a-form-item
          label="密码"
          name="password"
          :rules="[{ required: true, message: '请输入密码' }]"
        >
          <a-input-password
            v-model:value="form.password"
            size="large"
            placeholder="请输入密码"
          />
        </a-form-item>
        <a-button type="primary" html-type="submit" block size="large" :loading="loading">
          登录
        </a-button>
      </a-form>
      <div class="extra">
        还没有账号？
        <a @click="router.push('/register')">去注册</a>
        <a class="back" @click="router.push('/home')">返回首页</a>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.auth-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: linear-gradient(160deg, #e6f4ff, #f9f0ff 50%, #fff7e6);
}
.card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: 16px;
  padding: 28px 24px;
  box-shadow: 0 12px 40px rgba(22, 119, 255, 0.12);
}
.brand {
  color: #1677ff;
  font-weight: 700;
}
h2 {
  margin: 8px 0 16px;
}
.extra {
  margin-top: 16px;
  color: #8c8c8c;
  display: flex;
  gap: 12px;
  a {
    color: #1677ff;
    cursor: pointer;
  }
  .back {
    margin-left: auto;
    color: #8c8c8c;
  }
}
</style>
