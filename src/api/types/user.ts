export interface User {
  id: number
  loginNumber?: string
  nickName?: string
  email?: string
  picture?: string
  phone?: string
  city?: string
  job?: string
  intro?: string
  vip?: number | string
  type?: number
  status?: number
  loginTime?: string
  relationId?: string
  [key: string]: unknown
}

export interface LoginParams {
  loginType: 'account' | 'email'
  loginNumber: string
  password: string
}

export interface LoginResult {
  token: string
  user: User
}

export interface EmailRegisterParams {
  email: string
  code?: string
  password?: string
  [key: string]: unknown
}

export interface SiteConfig {
  appName?: string
  logo?: string
  icpDomain?: string
  copyrightText?: string
  analyticsScript?: string
  [key: string]: unknown
}
