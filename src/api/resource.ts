import { del, get, post } from './request'
import type { JpaPage, PageParams, ResourceCategory, ResourceItem } from './types'

/** 动态列表：后端必填 name（分类名） */
export function listResources(params: PageParams & Record<string, unknown> = {}) {
  return get<JpaPage<ResourceItem> | ResourceItem[]>('/api/app/resource/list', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
    name: params.name,
    type: params.type ?? 'app',
    ...params,
  })
}

/** 动态分类（图片类社区分组） */
export function listResourceCategories(type = 'images') {
  return get<ResourceCategory[]>('/api/rc/findByType', { type })
}

/** 后端 CreateOneResourceParams 按 multipart/form 绑定，不能发 JSON */
export function createResource(data: {
  cateName: string
  content: string
  type?: string
  title?: string
  share?: string
  mianjiId?: number | string
}) {
  const fd = new FormData()
  fd.append('cateName', data.cateName)
  fd.append('content', data.content)
  fd.append('type', data.type ?? 'app')
  if (data.title) fd.append('title', data.title)
  if (data.share) fd.append('share', data.share)
  if (data.mianjiId != null && data.mianjiId !== '') {
    fd.append('mianjiId', String(data.mianjiId))
  }
  return post('/api/app/resource/new', fd)
}

export function findResourceCategory(name: string) {
  return get<ResourceCategory>('/api/app/resource/find-resource-category', { name })
}

export function myReleasedResources(params: PageParams = {}) {
  return get<JpaPage<ResourceItem> | ResourceItem[]>('/api/app/resource/release', {
    page: params.page ?? 0,
    pageSize: params.pageSize ?? 20,
  })
}

export function deleteResource(id: number | string) {
  return del('/api/app/resource/delete', { id })
}

export function findResourceById(id: number | string) {
  return get<ResourceItem>('/api/app/resource/find-by-id', { id })
}

export function allResourceCategories() {
  return get<ResourceCategory[]>('/api/res/all')
}

export function findByCateId(params: Record<string, unknown>) {
  return get('/api/app/resource/findByCateId', params)
}
