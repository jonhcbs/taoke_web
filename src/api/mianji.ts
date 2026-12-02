import { del, get, post } from './request'
import type { JpaPage, MeetItem, PageParams } from './types'

export function listMeet(params: PageParams = {}) {
  return get<JpaPage<MeetItem> | MeetItem[]>('/api/mianji/list', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
  })
}

export function addMeet(data: Record<string, unknown>) {
  return post('/api/mianji/add', data)
}

export function findMeet(id: number | string) {
  return get<MeetItem>('/api/mianji/find', { id })
}

export function myMeet(params: PageParams = {}) {
  return get('/api/mianji/release', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
  })
}

export function removeMeet(id: number | string) {
  return del('/api/mianji/remove', { id })
}
