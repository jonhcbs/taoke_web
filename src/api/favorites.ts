import { get, post } from './request'
import type { FavoriteItem, JpaPage, PageParams } from './types'

export function addFavorite(data: Record<string, unknown>) {
  return post('/api/user/favorites/save', data)
}

export function removeFavorite(idValue: number | string) {
  return post('/api/user/favorites/remove', { idValue })
}

export function listFavorites(params: PageParams = {}) {
  return get<JpaPage<FavoriteItem> | FavoriteItem[] | Record<string, unknown>>(
    '/api/user/favorites/list',
    {
      page: params.page ?? 0,
      pageSize: params.pageSize ?? 20,
    },
  )
}
