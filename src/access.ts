import { getToken } from '@/utils/auth'

export function canAccess(auth?: boolean) {
  if (!auth) return true
  return !!getToken()
}
