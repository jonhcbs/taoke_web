export * from './result'
export * from './product'
export * from './user'

export interface ResourceItem {
  id?: number | string
  content?: string
  title?: string
  images?: string[] | string
  createTime?: string
  user?: import('./user').User
  category?: ResourceCategory
  type?: string
  [key: string]: unknown
}

export interface ResourceCategory {
  id?: number | string
  name?: string
  logo?: string
  [key: string]: unknown
}

export interface MeetItem {
  id?: number | string
  title?: string
  content?: string
  location?: string
  createTime?: string
  user?: import('./user').User
  [key: string]: unknown
}

export interface OrderItem {
  id?: number | string
  orderId?: string
  title?: string
  pic?: string
  price?: number | string
  status?: string | number
  createTime?: string
  goodsId?: string
  [key: string]: unknown
}

export interface FavoriteItem {
  id?: number | string
  productId?: string
  goodsId?: string
  title?: string
  mainPic?: string
  actualPrice?: number
  originalPrice?: number
  couponPrice?: number
  [key: string]: unknown
}

export interface CarouselItem {
  id?: number | string
  url?: string
  img?: string
  image?: string
  title?: string
  link?: string
  /** 折淘客轮播字段（与 Flutter ZheCarousel 对齐） */
  code?: string
  name?: string
  pic?: string
  get_url?: string
  date_time?: string
  [key: string]: unknown
}

export interface ZheCarouselResult {
  content?: CarouselItem[]
  status?: number
}

export interface HotWord {
  words?: string
  word?: string
  [key: string]: unknown
}
