import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios'
import { getToken, clearToken } from '@/utils/auth'
import { showApiMessage } from '@/utils/message'
import type { ApiResult } from './types'

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '',
  timeout: 30000,
})

instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers = config.headers || {}
    config.headers.Authorization = token
  }
  return config
})

function isApiResult(data: unknown): data is ApiResult {
  return !!data && typeof data === 'object' && 'state' in (data as object)
}

type RequestConfig = AxiosRequestConfig & { silent?: boolean }

instance.interceptors.response.use(
  (response: AxiosResponse) => {
    const data = response.data
    const silent = !!(response.config as RequestConfig).silent
    if (isApiResult(data)) {
      if (data.success === false) {
        if (!silent) showApiMessage({ ...data, success: false })
        if (
          data.state === 401 ||
          data.message?.includes('token') ||
          data.message?.includes('登录')
        ) {
          clearToken()
        }
        return Promise.reject(data)
      }
      // 接口成功不弹「获取成功」等提示，仅失败时提示
      return data.data as never
    }
    return data
  },
  (error) => {
    const silent = !!(error?.config as RequestConfig | undefined)?.silent
    if (!silent) {
      const msg = error?.response?.data?.message || error.message || '网络异常'
      showApiMessage({ success: false, message: msg, type: 'Toast' })
    }
    return Promise.reject(error)
  },
)

export async function request<T = unknown>(config: RequestConfig): Promise<T> {
  return instance.request<any, T>(config)
}

export function get<T = unknown>(url: string, params?: Record<string, unknown>, config?: RequestConfig) {
  return request<T>({ ...config, url, method: 'GET', params })
}

export function post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig) {
  return request<T>({ ...config, url, method: 'POST', data })
}

export function del<T = unknown>(url: string, params?: Record<string, unknown>, config?: AxiosRequestConfig) {
  return request<T>({ ...config, url, method: 'DELETE', params })
}

/** 部分 DTK 接口 data 是 JSON 字符串，统一解包 */
function unwrapDtkPayload(raw: unknown): any {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw)
    } catch {
      return raw
    }
  }
  return raw
}

/** 大淘客列表：兼容 list / lists / 嵌套 data */
export async function getDtkList<T = unknown>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T[]> {
  const raw = unwrapDtkPayload(await request<any>({ url, method: 'GET', params }))
  if (Array.isArray(raw)) return raw as T[]
  if (raw?.list && Array.isArray(raw.list)) return raw.list as T[]
  if (raw?.lists && Array.isArray(raw.lists)) return raw.lists as T[]
  if (raw?.data?.list && Array.isArray(raw.data.list)) return raw.data.list as T[]
  if (raw?.data?.lists && Array.isArray(raw.data.lists)) return raw.data.lists as T[]
  return []
}

export async function getDtkData<T = unknown>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const raw = unwrapDtkPayload(await request<any>({ url, method: 'GET', params }))
  if (raw?.data !== undefined && typeof raw === 'object' && !Array.isArray(raw)) {
    return unwrapDtkPayload(raw.data) as T
  }
  return raw as T
}

export default instance
