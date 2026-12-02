import { BREAKPOINT } from './index'

export { BREAKPOINT }

export function getGoodsColumns(width: number): number {
  if (width < BREAKPOINT.mobile) return 2
  if (width < BREAKPOINT.tablet) return 3
  return 4
}

export function isMobileWidth(width: number): boolean {
  return width < BREAKPOINT.mobile
}

export function isDesktopWidth(width: number): boolean {
  return width >= BREAKPOINT.tablet
}
