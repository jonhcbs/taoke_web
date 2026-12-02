import { getPrivilegeLink } from '@/api/dtk'
import { copyText, openExternal } from '@/utils/format'
import { toastError, toastSuccess } from '@/utils/message'

export interface ZheProductLike {
  tao_id?: string
  goodsId?: string
  coupon_id?: string
  couponId?: string
  item_url?: string
  itemLink?: string
  [key: string]: unknown
}

export function getTaoId(p: ZheProductLike): string {
  return String(p.tao_id || p.goodsId || '').trim()
}

export function getCouponId(p: ZheProductLike): string {
  return String(p.coupon_id || p.couponId || '').trim()
}

/** 与 Flutter ZheProductDetailPage._fallbackUrl 对齐 */
export function buildFallbackCouponUrl(p: ZheProductLike): string {
  const couponId = getCouponId(p)
  const taoId = getTaoId(p)
  if (couponId && couponId !== '0' && taoId) {
    return `https://uland.taobao.com/coupon/edetail?activityId=${couponId}&itemId=${taoId}`
  }
  const itemUrl = String(p.item_url || p.itemLink || '').trim()
  if (itemUrl) return itemUrl
  if (taoId) return `https://uland.taobao.com/item/edetail?id=${taoId}`
  return ''
}

export async function fetchPrivilege(p: ZheProductLike) {
  const id = getTaoId(p)
  if (!id) throw new Error('商品ID为空')
  return getPrivilegeLink({ goodsId: id })
}

/** 领券并跳转下单（大淘客转链优先，失败用淘宝兜底链接） */
export async function claimCouponAndOpen(p: ZheProductLike) {
  const fallback = buildFallbackCouponUrl(p)
  try {
    const link = await fetchPrivilege(p)
    const url =
      link?.couponClickUrl ||
      link?.itemUrl ||
      link?.shortUrl ||
      (link as any)?.kuaiZhanUrl ||
      fallback
    if (!url) {
      toastError('优惠券链接未加载，请稍后再试')
      return false
    }
    openExternal(String(url))
    return true
  } catch {
    if (fallback) {
      openExternal(fallback)
      return true
    }
    toastError('转链失败，请稍后再试')
    return false
  }
}

export async function copyTaobaoPassword(p: ZheProductLike) {
  try {
    const link = await fetchPrivilege(p)
    const pwd = link?.longTpwd || link?.tpwd
    if (!pwd) {
      toastError('口令未加载，请稍后再试')
      return false
    }
    await copyText(String(pwd))
    toastSuccess('复制成功,打开淘宝APP领取优惠券')
    return true
  } catch {
    toastError('口令获取失败')
    return false
  }
}

const STORAGE_PREFIX = 'zhe_product_'

export function saveZheProduct(p: ZheProductLike) {
  const id = getTaoId(p)
  if (!id) return
  sessionStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(p))
}

export function loadZheProduct(id: string): ZheProductLike | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_PREFIX + id)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
