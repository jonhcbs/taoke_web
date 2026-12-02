import { get, getDtkData, getDtkList } from './request'
import type { BrandItem, CategoryItem, HotWord, PrivilegeLink, Product } from './types'

const BASE = '/tkapi/api/v1/dtk/apis'

export function getCategories() {
  return getDtkList<CategoryItem>(`${BASE}/categorys`)
}

export function getGoods(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/goods`, {
    pageId: params.pageId ?? params.page ?? 1,
    pageSize: params.pageSize ?? 20,
    cids: params.cids ?? params.cid,
    sort: params.sort,
    subcid: params.subcid,
    ...params,
  })
}

export function getNineNineGoods(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/nine-nine-goods`, {
    pageId: params.pageId ?? params.page ?? 1,
    pageSize: params.pageSize ?? 20,
    nineCid: params.nineCid ?? -1,
    ...params,
  })
}

export function getProductDetailAll(productId: string) {
  return getDtkData<any>(`${BASE}/product-detail-all/${productId}`)
}

export function getPrivilegeLink(params: Record<string, unknown>) {
  return getDtkData<PrivilegeLink>(`${BASE}/privilege-link`, params)
}

export function getSimilar(params: Record<string, unknown>) {
  return getDtkList<Product>(`${BASE}/similar`, params)
}

export function getHotSearchWords() {
  return getDtkList<HotWord>(`${BASE}/hot-search-worlds`)
}

export function getSearchWords(params: Record<string, unknown>) {
  return getDtkList<HotWord>(`${BASE}/search-worlds`, params)
}

export function superSearch(params: Record<string, unknown>) {
  return getDtkList<Product>(`${BASE}/super-search`, {
    pageId: params.pageId ?? params.page ?? 1,
    pageSize: params.pageSize ?? 20,
    keyWords: params.keyWords ?? params.keyword,
    type: params.type ?? 0,
    ...params,
  })
}

export function getBrandList(params: Record<string, unknown> = {}) {
  return getDtkList<BrandItem>(`${BASE}/brand-list`, {
    pageId: params.pageId ?? 1,
    pageSize: params.pageSize ?? 20,
    // 后端 BrandListParamsModel：cid / pageId / pageSize 均为必填
    cid: params.cid ?? params.cids,
    ...params,
  })
}

export function getBrandDetail(params: Record<string, unknown>) {
  return getDtkData<any>(`${BASE}/brand-detail`, {
    brandId: params.brandId ?? params.brandIds,
    pageId: params.pageId ?? 1,
    pageSize: params.pageSize ?? 20,
    ...params,
  })
}

export function getDdq(params: Record<string, unknown> = {}) {
  return getDtkData<any>(`${BASE}/ddq`, params)
}

export function getTop(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/top`, {
    pageId: params.pageId ?? 1,
    pageSize: params.pageSize ?? 20,
    rankType: params.rankType ?? 1,
    ...params,
  })
}

export function getHotDay(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/hot-day`, {
    pageId: params.pageId ?? 1,
    pageSize: params.pageSize ?? 20,
    ...params,
  })
}

export function getSpeider(params: Record<string, unknown> = {}) {
  return getDtkData<any>(`${BASE}/speider`, params)
}

export function getTopicGoods(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/topic-goods`, params)
}

/** 折上折：必填 pageId / pageSize / sort */
export function getDiscountGoods(params: Record<string, unknown> = {}) {
  return getDtkList<Product>(`${BASE}/discount-goods`, {
    pageId: params.pageId ?? params.page ?? 1,
    pageSize: params.pageSize ?? 20,
    sort: params.sort ?? '2',
    cids: params.cids ?? params.cid ?? '',
    ...params,
  })
}

export function getJdSearch(params: Record<string, unknown> = {}, silent = true) {
  return get(
    `${BASE}/jd-search`,
    {
      pageId: params.pageId ?? 1,
      pageSize: params.pageSize ?? 20,
      keyword: params.keyword ?? params.keyWords ?? '热销',
      ...params,
    },
    { silent },
  )
}

/** 京东9.9：后端 sort 为 int 必填 */
export function getJdNines(params: Record<string, unknown> = {}, silent = true) {
  return get(
    `${BASE}/jd-nines`,
    {
      pageId: params.pageId ?? 1,
      pageSize: params.pageSize ?? 20,
      sort: params.sort ?? 0,
      ...params,
    },
    { silent },
  )
}

export function getJdPhb(params: Record<string, unknown> = {}, silent = true) {
  return get(
    `${BASE}/jd-phb`,
    {
      page: params.page ?? params.pageId ?? 1,
      pageSize: params.pageSize ?? 20,
      ...params,
    },
    { silent },
  )
}

export function getPddSearch(params: Record<string, unknown> = {}) {
  return get(`${BASE}/pdd-search`, params)
}

export function getSubCategory(params: Record<string, unknown> = {}) {
  return getDtkData<any>(`${BASE}/sub-category`, params)
}
