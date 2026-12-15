const MARK = 'data-site-analytics'

/** 有脚本才插入；空字符串会清掉已插入的统计代码。 */
export function applyAnalyticsScript(raw?: string | null) {
  document.querySelectorAll(`[${MARK}]`).forEach((node) => node.remove())
  const code = (raw ?? '').trim()
  if (!code) return

  const html = /<\w+/i.test(code) ? code : `<script>${code}</script>`
  const tpl = document.createElement('template')
  tpl.innerHTML = html

  tpl.content.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && !(node.textContent || '').trim()) return
    if (node instanceof HTMLScriptElement) {
      const script = document.createElement('script')
      script.setAttribute(MARK, '1')
      for (const attr of node.attributes) script.setAttribute(attr.name, attr.value)
      script.text = node.text
      document.body.appendChild(script)
      return
    }
    if (node instanceof HTMLElement) {
      const el = node.cloneNode(true) as HTMLElement
      el.setAttribute(MARK, '1')
      document.body.appendChild(el)
    }
  })
}
