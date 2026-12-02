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

export function openExternal(url?: string) {
  if (!url) return
  const ua = navigator.userAgent.toLowerCase()
  const isWechat = ua.includes('micromessenger')
  if (isWechat) {
    window.location.href = url
  } else {
    window.open(url, '_blank', 'noopener,noreferrer')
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
