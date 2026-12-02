export interface Product {
  goodsId: string
  title: string
  dtitle: string
  mainPic: string
  imgs: string
  detailPics: string
  originalPrice: number
  actualPrice: number
  couponPrice: number
  monthSales: number
  twoHoursSales: number
  dailySales: number
  shopName: string
  shopType: number
  shopLogo: string
  brandName: string
  brandId?: string | number
  couponLink: string
  couponStartTime: string
  couponEndTime: string
  commissionRate: number
  cid: number
  subcid: unknown[]
  desc: string
  itemLink?: string
  sellerId?: string
  marketingMainPic?: string
  couponConditions?: string
  shopLevel?: number
  id?: number
  [key: string]: unknown
}

export interface CategoryItem {
  cid: number | string
  cname: string
  cpic?: string
  subcategories?: CategoryItem[]
  [key: string]: unknown
}

export interface PrivilegeLink {
  couponClickUrl?: string
  itemUrl?: string
  tpwd?: string
  longTpwd?: string
  shortUrl?: string
  couponInfo?: string
  maxCommissionRate?: string | number
  [key: string]: unknown
}

export interface BrandItem {
  brandId?: string | number
  brandName?: string
  brandLogo?: string
  brandFeatures?: string
  sales?: number
  [key: string]: unknown
}
