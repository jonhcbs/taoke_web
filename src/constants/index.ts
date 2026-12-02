export const APP_TITLE = import.meta.env.VITE_APP_TITLE || '折扣网'
export const TOKEN_KEY = 'DD_TOKEN'
export const DEFAULT_PAGE_SIZE = 20

export const BREAKPOINT = {
  mobile: 768,
  tablet: 1200,
} as const

export const TAB_ROUTES = [
  { path: '/home', title: '首页', icon: 'HomeOutlined' },
  { path: '/nine-nine', title: '9.9包邮', icon: 'GiftOutlined' },
  { path: '/cates', title: '分类', icon: 'AppstoreOutlined' },
  { path: '/fav', title: '收藏', icon: 'HeartOutlined', auth: true },
  { path: '/profile', title: '我的', icon: 'UserOutlined' },
] as const
