import { get, post } from './request'
import type { SiteConfig } from './types'

export function getSiteConfig() {
  return get<SiteConfig>('/api/public/site-config')
}

export interface PasswordPolicy {
  minLength?: string | number
  requireUppercase?: string | boolean
  requireLowercase?: string | boolean
  requireDigit?: string | boolean
  requireSpecial?: string | boolean
}

export function getPasswordPolicy() {
  return get<PasswordPolicy>('/api/public/password-policy')
}

export function getFriends() {
  return get('/api/public/friends')
}

export function getTextAll() {
  return get('/api/blog/getTextAll')
}

export function getSystemAvatars() {
  return get('/api/pic/list')
}

export function getJobCities() {
  return get('/api/public/jobs/city')
}

export function findResourceComment(params: Record<string, unknown>) {
  return get('/api/public/find-resource-comment', params)
}

export function addComment(data: Record<string, unknown>) {
  return post('/api/public/add-comment', data)
}
