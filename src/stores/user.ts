import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import * as userApi from '@/api/user'
import type { LoginParams, User } from '@/api/types'
import { clearToken, getToken, setToken } from '@/utils/auth'
import { toastSuccess } from '@/utils/message'

function pickDisplayName(u: User | null | undefined, hasToken: boolean): string {
  if (!u) return hasToken ? '用户' : '未登录'
  const showName = String((u as any).showName || '').trim()
  return (
    u.nickName ||
    u.loginNumber ||
    u.email ||
    showName ||
    (u.id != null ? `用户${u.id}` : '用户')
  )
}

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken())
  const user = ref<User | null>(null)
  const bootstrapped = ref(false)

  const isLogin = computed(() => !!token.value && !!user.value)
  const displayName = computed(() => pickDisplayName(user.value, !!token.value))

  async function bootstrap() {
    if (!token.value) {
      bootstrapped.value = true
      return
    }
    try {
      user.value = await userApi.getUserByToken()
    } catch {
      token.value = ''
      user.value = null
      clearToken()
    } finally {
      bootstrapped.value = true
    }
  }

  async function login(params: LoginParams) {
    const api = params.loginType === 'email' ? userApi.loginByEmail : userApi.loginByAccount
    const res: any = await api(params)
    const nextToken = res?.token || res?.data?.token
    const nextUser = (res?.user || res?.data?.user || null) as User | null
    if (!nextToken) throw new Error('登录失败：未返回 token')
    token.value = nextToken
    setToken(nextToken)
    user.value = nextUser
    // 邮箱注册用户 nickName/loginNumber 常为空，再拉一次完整资料
    try {
      user.value = await userApi.getUserByToken()
    } catch {
      /* 保留 login 返回的 user */
    }
    toastSuccess('登录成功')
    return { token: nextToken, user: user.value }
  }

  async function doLogout() {
    try {
      await userApi.logout()
    } catch {
      /* ignore */
    }
    token.value = ''
    user.value = null
    clearToken()
  }

  async function refreshUser() {
    if (!token.value) return
    user.value = await userApi.getUserByToken()
  }

  function setUser(u: User | null) {
    user.value = u
  }

  return {
    token,
    user,
    bootstrapped,
    isLogin,
    displayName,
    bootstrap,
    login,
    doLogout,
    refreshUser,
    setUser,
  }
})
