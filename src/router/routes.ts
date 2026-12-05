import type { RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/BasicLayout.vue'),
    children: [
      { path: '', name: 'home', component: () => import('@/pages/home/index.vue'), meta: { title: '首页', tab: true } },
      // 兼容旧链接 /home → /
      { path: 'home', redirect: '/' },
      { path: 'nine-nine', name: 'nineNine', component: () => import('@/pages/nine-nine/index.vue'), meta: { title: '9.9包邮', tab: true } },
      { path: 'cates', name: 'cates', component: () => import('@/pages/category/index.vue'), meta: { title: '分类', tab: true } },
      { path: 'cates/:cid', name: 'cateGoods', component: () => import('@/pages/category/goods.vue'), meta: { title: '分类商品' } },
      { path: 'fav', name: 'fav', component: () => import('@/pages/favorite/index.vue'), meta: { title: '收藏', tab: true, auth: true } },
      { path: 'profile', name: 'profile', component: () => import('@/pages/profile/index.vue'), meta: { title: '我的', tab: true } },
      { path: 'search', name: 'search', component: () => import('@/pages/search/index.vue'), meta: { title: '搜索' } },
      { path: 'goods/:goodsId', name: 'goodsDetail', component: () => import('@/pages/goods/detail.vue'), meta: { title: '商品详情' } },
      { path: 'brand', name: 'brand', component: () => import('@/pages/brand/index.vue'), meta: { title: '精选品牌' } },
      { path: 'brand/:id', name: 'brandDetail', component: () => import('@/pages/brand/detail.vue'), meta: { title: '品牌详情' } },
      { path: 'rank', name: 'rank', component: () => import('@/pages/rank/index.vue'), meta: { title: '排行榜' } },
      { path: 'zhe', name: 'zhe', component: () => import('@/pages/zhe/index.vue'), meta: { title: '折上折' } },
      { path: 'topic', name: 'topic', component: () => import('@/pages/topic/index.vue'), meta: { title: '专题商品' } },
      { path: 'zhe-goods/:taoId', name: 'zheGoodsDetail', component: () => import('@/pages/zhe-goods/detail.vue'), meta: { title: '商品详情' } },
      { path: 'waimai/elm', name: 'elm', component: () => import('@/pages/waimai/elm.vue'), meta: { title: '饿了么', hidden: true } },
      { path: 'waimai/meituan', name: 'meituan', component: () => import('@/pages/waimai/meituan.vue'), meta: { title: '美团领券', hidden: true } },
      { path: 'order', name: 'order', component: () => import('@/pages/order/index.vue'), meta: { title: '我的订单', auth: true } },
      { path: 'dyn', name: 'dyn', component: () => import('@/pages/resource/index.vue'), meta: { title: '动态' } },
      { path: 'dyn/write', name: 'dynWrite', component: () => import('@/pages/resource/write.vue'), meta: { title: '发布动态', auth: true } },
      { path: 'dyn/:id', name: 'dynDetail', component: () => import('@/pages/resource/detail.vue'), meta: { title: '动态详情' } },
      { path: 'hao', name: 'hao', component: () => import('@/pages/hao/index.vue'), meta: { title: '今日好价' } },
      // 原面基功能保留路由但不在导航暴露
      { path: 'meet', name: 'meet', component: () => import('@/pages/meet/index.vue'), meta: { title: '面基', hidden: true } },
      { path: 'meet/add', name: 'meetAdd', component: () => import('@/pages/meet/add.vue'), meta: { title: '申请面基', auth: true, hidden: true } },
      { path: 'setting', name: 'setting', component: () => import('@/pages/setting/index.vue'), meta: { title: '设置', auth: true } },
      { path: 'setting/profile', name: 'settingProfile', component: () => import('@/pages/setting/profile.vue'), meta: { title: '编辑资料', auth: true } },
      { path: 'xb', name: 'xb', component: () => import('@/pages/xb/index.vue'), meta: { title: '线报' } },
      { path: 'jd', name: 'jd', component: () => import('@/pages/jd/index.vue'), meta: { title: '京东推荐', hidden: true } },
      { path: 'report', name: 'report', component: () => import('@/pages/report/index.vue'), meta: { title: '举报', auth: true } },
    ],
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/pages/login/index.vue'),
    meta: { title: '登录', blank: true },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/pages/register/index.vue'),
    meta: { title: '注册', blank: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'notFound',
    component: () => import('@/pages/exception/404.vue'),
    meta: { title: '页面不存在', blank: true },
  },
]
