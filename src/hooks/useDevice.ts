import { computed } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { BREAKPOINT, getGoodsColumns, isDesktopWidth, isMobileWidth } from '@/constants/breakpoint'

export function useDevice() {
  const { width, height } = useWindowSize()

  const isMobile = computed(() => isMobileWidth(width.value))
  const isDesktop = computed(() => isDesktopWidth(width.value))
  const isTablet = computed(
    () => width.value >= BREAKPOINT.mobile && width.value < BREAKPOINT.tablet,
  )
  const goodsColumns = computed(() => getGoodsColumns(width.value))

  return {
    width,
    height,
    isMobile,
    isDesktop,
    isTablet,
    goodsColumns,
  }
}
