/** 将折淘客完整 URL 转为可请求地址（开发走 Vite 代理，生产直连） */
export function toZheProxyUrl(fullUrl: string): string {
  if (!fullUrl) return ''
  try {
    const u = new URL(fullUrl)
    if (u.hostname.includes('zhetaoke.com')) {
      // 生产：直连折淘客（接口已 Access-Control-Allow-Origin: *）
      // 开发：走 Vite 代理，避免本地调试跨域
      if (import.meta.env.PROD) {
        return u.toString()
      }
      // https://api.zhetaoke.com:10001/api/xxx -> /zhe-open/api/xxx
      // https://api.zhetaoke.com:10003/api/xxx -> /zhe-open3/api/xxx
      const prefix = u.port === '10003' ? '/zhe-open3' : '/zhe-open'
      return `${prefix}${u.pathname}${u.search}`
    }
  } catch {
    /* ignore */
  }
  return fullUrl
}

export function mapZheProduct(p: any, idx = 0) {
  // 保留折淘客原始字段，同时补齐通用 Product 字段供列表展示
  return {
    ...p,
    goodsId: String(p.tao_id || p.goodsId || p.item_id || idx),
    tao_id: String(p.tao_id || p.goodsId || p.item_id || idx),
    title: p.title || p.tao_title || '',
    dtitle: p.title || p.tao_title || '',
    tao_title: p.tao_title || p.title || '',
    mainPic: p.pict_url || p.white_image || p.mainPic || '',
    pict_url: p.pict_url || p.white_image || p.mainPic || '',
    imgs: p.small_images || '',
    small_images: p.small_images || '',
    detailPics: '',
    originalPrice: Number(p.size || p.originalPrice || 0),
    size: p.size || p.originalPrice || '',
    actualPrice: Number(p.quanhou_jiage || p.actualPrice || 0),
    quanhou_jiage: p.quanhou_jiage || p.actualPrice || '',
    couponPrice: Number(p.coupon_info_money || p.couponPrice || 0),
    coupon_info_money: p.coupon_info_money || p.couponPrice || '',
    coupon_id: p.coupon_id || p.couponId || '',
    coupon_info: p.coupon_info || '',
    monthSales: Number(p.volume || p.sellCount || p.monthSales || 0),
    volume: p.volume || p.sellCount || '',
    twoHoursSales: 0,
    dailySales: 0,
    shopName: p.shop_title || p.nick || '',
    shop_title: p.shop_title || p.nick || '',
    shopType: Number(p.user_type || 0),
    shopLogo: p.shopIcon || '',
    brandName: p.pinpai_name || '',
    couponLink: '',
    couponStartTime: p.coupon_start_time || '',
    couponEndTime: p.coupon_end_time || '',
    commissionRate: Number(p.tkrate3 || 0),
    cid: 0,
    subcid: [],
    desc: p.jianjie || '',
    jianjie: p.jianjie || '',
    itemLink: p.item_url || '',
    item_url: p.item_url || '',
  }
}
