<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { emailRegister, sendEmailCode } from '@/api/user'
import { getPasswordPolicy, type PasswordPolicy } from '@/api/public'
import { useUserStore } from '@/stores/user'
import { toastError, toastSuccess } from '@/utils/message'

const router = useRouter()
const route = useRoute()
const user = useUserStore()
const loading = ref(false)
const sending = ref(false)
const policy = ref<PasswordPolicy>({ minLength: 6 })
const form = reactive({
  email: '',
  code: '',
  password: '',
})

function toBool(v: string | boolean | undefined) {
  if (typeof v === 'boolean') return v
  return v === 'true' || v === '1'
}

const minLen = computed(() => {
  const n = Number(policy.value.minLength)
  return Number.isFinite(n) && n >= 4 ? n : 6
})

const passwordRules = computed(() => {
  const rules: any[] = [
    { required: true, message: '请设置密码' },
    { min: minLen.value, message: `密码至少 ${minLen.value} 位` },
  ]
  if (toBool(policy.value.requireUppercase)) {
    rules.push({ pattern: /[A-Z]/, message: '密码须包含大写字母' })
  }
  if (toBool(policy.value.requireLowercase)) {
    rules.push({ pattern: /[a-z]/, message: '密码须包含小写字母' })
  }
  if (toBool(policy.value.requireDigit)) {
    rules.push({ pattern: /\d/, message: '密码须包含数字' })
  }
  if (toBool(policy.value.requireSpecial)) {
    rules.push({ pattern: /[^A-Za-z0-9]/, message: '密码须包含特殊符号' })
  }
  return rules
})

const passwordTip = computed(() => {
  const parts = [`至少 ${minLen.value} 位`]
  if (toBool(policy.value.requireUppercase)) parts.push('大写字母')
  if (toBool(policy.value.requireLowercase)) parts.push('小写字母')
  if (toBool(policy.value.requireDigit)) parts.push('数字')
  if (toBool(policy.value.requireSpecial)) parts.push('特殊符号')
  return parts.join('，')
})

onMounted(async () => {
  try {
    policy.value = (await getPasswordPolicy()) || { minLength: 6 }
  } catch {
    policy.value = { minLength: 6 }
  }
})

async function sendCode() {
  if (!form.email) {
    toastError('请先填写邮箱')
    return
  }
  sending.value = true
  try {
    await sendEmailCode({ email: form.email })
    toastSuccess('验证码已发送，请查收邮箱')
  } catch {
    /* request 层已提示 */
  } finally {
    sending.value = false
  }
}

async function submit() {
  if (!form.email || !form.code || !form.password) {
    toastError('请填写完整注册信息')
    return
  }
  loading.value = true
  try {
    await emailRegister({
      email: form.email,
      code: form.code,
      password: form.password,
    })
    await user.login({
      loginType: 'email',
      loginNumber: form.email,
      password: form.password,
    })
    const redirect = (route.query.redirect as string) || '/profile'
    router.replace(redirect)
  } catch {
    /* request 层已提示 */
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="card">
      <h2>邮箱注册</h2>
      <a-form :model="form" layout="vertical" @finish="submit">
        <a-form-item
          label="邮箱"
          name="email"
          :rules="[
            { required: true, message: '请输入邮箱' },
            { type: 'email', message: '邮箱格式不正确' },
          ]"
        >
          <a-input v-model:value="form.email" size="large" placeholder="请输入邮箱" />
        </a-form-item>
        <a-form-item label="验证码" name="code" :rules="[{ required: true, message: '请输入验证码' }]">
          <div class="code-row">
            <a-input v-model:value="form.code" size="large" placeholder="邮箱验证码" />
            <a-button :loading="sending" @click.prevent="sendCode">获取验证码</a-button>
          </div>
        </a-form-item>
        <a-form-item label="密码" name="password" :rules="passwordRules" :extra="`要求：${passwordTip}`">
          <a-input-password v-model:value="form.password" size="large" placeholder="设置密码" />
        </a-form-item>
        <a-button type="primary" html-type="submit" block size="large" :loading="loading">注册</a-button>
      </a-form>
      <div class="extra">
        已有账号？
        <a @click="router.push('/login')">去登录</a>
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
  background: linear-gradient(160deg, #e6f4ff, #fff7e6);
}
.card {
  width: 100%;
  max-width: 420px;
  background: #fff;
  border-radius: 16px;
  padding: 28px 24px;
}
.code-row {
  display: flex;
  gap: 8px;
}
.extra {
  margin-top: 16px;
  a {
    color: #1677ff;
    cursor: pointer;
  }
}
</style>
