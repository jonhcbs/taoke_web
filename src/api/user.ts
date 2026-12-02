import { get, post } from './request'
import type { EmailRegisterParams, LoginParams, LoginResult, User } from './types'

export function loginByAccount(params: LoginParams) {
  return post<LoginResult>('/api/user-public/login', params)
}

export function loginByEmail(params: LoginParams) {
  return post<LoginResult>('/api/user-public/login-by-email', params)
}

export function sendEmailCode(data: EmailRegisterParams) {
  return post('/api/user-public/email-register', data)
}

export function emailRegister(data: EmailRegisterParams) {
  return post('/api/user-public/email-valid', data)
}

export function getUserByToken() {
  return get<User>('/api/get-user-by-token')
}

export function logout() {
  return post('/api/user/logout')
}

export function updateUsername(username: string) {
  return post<boolean>('/api/user/update-username', { username, name: username, nickName: username })
}

export function updateCity(city: string) {
  return post('/api/user/update-city', { city })
}

export function updateJob(job: string) {
  return post('/api/user/update-job', { job })
}

export function updateDesc(intro: string) {
  return post('/api/user/update-desc', { intro, desc: intro })
}

export function updateAvatar(picture: string) {
  return post('/api/update-avatar', { picture })
}

export function openVip() {
  return post('/api/open-vip')
}

export function getUserFiles(params?: Record<string, unknown>) {
  return get('/api/file/user', params)
}

export function uploadFile(file: File, folder = 'avatar') {
  const form = new FormData()
  form.append('file', file)
  form.append('folder', folder)
  return post('/api/file/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
