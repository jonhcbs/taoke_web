import { getPrivilegeLink } from '@/api/dtk'
import type { PrivilegeLink } from '@/api/types'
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

/** 只取转链结果里的推广链接，禁止用列表里的裸 itemLink / couponLink */
export function pickPrivilegeUrl(link?: PrivilegeLink | null): string {
  if (!link) return ''
  return String(
    link.couponClickUrl ||
      link.itemUrl ||
      link.shortUrl ||
      (link as any).kuaiZhanUrl ||
      '',
  ).trim()
}

export async function fetchPrivilege(p: ZheProductLike) {
  const id = getTaoId(p)
  if (!id) throw new Error('商品ID为空')
  return getPrivilegeLink({ goodsId: id })
}

/**
 * 领券并跳转：必须走转链接口拿到带 pid 的链接。
 * 转链失败 / 无推广链时只提示，绝不跳淘宝原生裸链（防丢佣）。
 */
export async function claimCouponAndOpen(p: ZheProductLike) {
  try {
    const link = await fetchPrivilege(p)
    const url = pickPrivilegeUrl(link)
    if (!url) {
      toastError('转链失败，请稍后再试')
      return false
    }
    openExternal(url)
    return true
  } catch {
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
    toastError('口令获取失败，请稍后再试')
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
