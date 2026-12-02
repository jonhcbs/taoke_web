import { get } from './request'
import type { CarouselItem } from './types'

export function getCarouselList() {
  return get<CarouselItem[] | Record<string, unknown>>('/api/zhe/carousel-list')
}

export function getZheAppKey() {
  return get<string | Record<string, unknown>>('/api/zhe/app-key')
}

export interface ZhePublicConfig {
  appKey?: string
  sid?: string
  pid?: string
}

export function getZheConfig() {
  return get<ZhePublicConfig>('/api/zhe/config')
}

export function getElm() {
  return get('/api/zhe/elm')
}

export function getMeituan() {
  return get('/api/zhe/mt/tg')
}

export function getBestSellerProducts(params?: Record<string, unknown>) {
  return get('/api/zhe/bast_seller_products', params)
}

export function getZheInfo() {
  return get('/api/zhe/info')
}
