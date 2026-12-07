export function formatPrice(value?: number | string | null): string {
  const n = Number(value ?? 0)
  if (Number.isNaN(n)) return '0.00'
  return n.toFixed(2)
}

export function formatSales(value?: number | string | null): string {
  const n = Number(value ?? 0)
  if (n >= 10000) return `${(n / 10000).toFixed(1)}万`
  return String(n)
}

export function splitImages(imgs?: string): string[] {
  if (!imgs) return []
  return imgs
    .split(/[,|]/)
    .map((s) => s.trim())
    .filter(Boolean)
}

/** 是否更像 App/小程序内嵌 WebView（这类环境 window.open 经常被吞、点了没反应） */
function isEmbeddedWebView(ua: string) {
  return (
    ua.includes('micromessenger') ||
    ua.includes('webview') ||
    ua.includes('; wv)') ||
    ua.includes('flutter') ||
    ua.includes('uni-app') ||
    ua.includes('html5plus') ||
    // iOS WKWebView：有 AppleWebKit 但通常没有独立 Safari 的 Version/xxx Safari 特征
    (/iphone|ipad|ipod/.test(ua) && /applewebkit/.test(ua) && !/safari/.test(ua)) ||
    (/iphone|ipad|ipod/.test(ua) && /applewebkit/.test(ua) && !/version\//.test(ua))
  )
}

/**
 * 打开外部领券/商品链接。
 * Safari 直开会成功；App WebView 里 window.open('_blank') 常无回调也无跳转，需同页跳或兜底。
 */
export function openExternal(url?: string) {
  if (!url) return
  const ua = navigator.userAgent.toLowerCase()
  const useSameWindow =
    isEmbeddedWebView(ua) || /mobile|android|iphone|ipad|ipod/.test(ua)

  if (useSameWindow) {
    window.location.assign(url)
    return
  }

  const win = window.open(url, '_blank', 'noopener,noreferrer')
  // 被系统/容器拦截时返回 null，再兜底同页跳
  if (win == null) {
    window.location.assign(url)
  }
}

export function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text)
  }
  return new Promise((resolve, reject) => {
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    try {
      document.execCommand('copy')
      resolve()
    } catch (e) {
      reject(e)
    } finally {
      document.body.removeChild(el)
    }
  })
}
