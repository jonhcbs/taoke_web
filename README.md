# 折扣网 · Web 商城

<p align="center">
  <strong>折扣网</strong> — 淘客优惠券导购站 C 端 Web<br/>
  Vue 3 · TypeScript · Vite · Ant Design Vue · 响应式双端
</p>

<p align="center">
  <a href="./README.md">简体中文</a> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  <img alt="Vue" src="https://img.shields.io/badge/Vue-3.5-42b883?style=flat-square&logo=vuedotjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img alt="Ant Design Vue" src="https://img.shields.io/badge/Ant%20Design%20Vue-4-0170FE?style=flat-square&logo=antdesign&logoColor=white" />
  <img alt="Pinia" src="https://img.shields.io/badge/Pinia-State-yellow?style=flat-square" />
  <img alt="Responsive" src="https://img.shields.io/badge/Responsive-PC%20%26%20Mobile-ff6b6b?style=flat-square" />
  <img alt="License" src="https://img.shields.io/badge/License-Private-lightgrey?style=flat-square" />
</p>

<p align="center">
  <a href="https://www.lingsky.com"><img alt="Online Demo" src="https://img.shields.io/badge/🌐%20在线演示-www.lingsky.com-1677ff?style=for-the-badge" /></a>
</p>

---

## ✨ 项目简介

本项目是 **C 端 Web 商城**，产品定位为**淘客优惠券导购站**：

- 商品 / 优惠券数据来自 **大淘客、折淘客** 等开放平台（经自有后端代理）
- 用户体系、收藏、订单、社区动态等走 **Spring Boot 自有 API**
- **同一套代码**同时适配 **PC 与手机浏览器**（响应式，非两套站点）

| 项 | 说明 |
|---|---|
| 🖥️ 在线地址 | [https://www.lingsky.com](https://www.lingsky.com) |
| 📱 双端支持 | 手机端底部 Tab + PC 顶栏导航，断点自适应 |
| 🔌 后端 API | 自有 HTTPS API（Spring Boot / Kotlin，地址不对外公开） |
| 🎛️ 管理后台 | 独立工程 `taoke_server_admin`（非本仓库，地址不对外公开） |

---

## 🚀 在线体验

| 端 | 地址 | 说明 |
|---|---|---|
| 商城首页 | [https://www.lingsky.com](https://www.lingsky.com) | 推荐商品、轮播、宫格入口 |

> 建议用 Chrome / Edge / 手机 Safari / 微信内置浏览器访问；可直接缩小窗口验证 PC ↔ 手机布局切换。

---

## 🧩 功能特性

### 导购核心
- 🏠 **首页**：轮播专题、宫格菜单、分类 Tab、商品瀑布流无限加载
- 🔍 **搜索**：全站商品搜索与结果列表
- 📦 **商品详情**：券后价、店铺信息、转链领券 / 淘口令
- 🏷️ **频道页**：9.9 包邮、精选品牌、排行榜、折上折、今日好价、线报
- 🧾 **专题页**：折淘客专题商品（含 sid / pid 渠道参数）

### 用户与社区
- 🔐 **登录 / 注册**：账号 / 邮箱登录，注册密码策略与后端配置联动
- ❤️ **收藏**：登录后收藏 / 取消收藏
- 📋 **我的订单**：按淘宝客渠道关系查询佣金订单
- 📝 **动态社区**：分类浏览、详情、发布动态
- 👤 **个人中心**：资料、设置、订单入口

### 工程能力
- 📐 **一套代码双端**：`useDevice` + 断点驱动布局（768 / 1200）
- ♻️ **无限滚动**：`IntersectionObserver` + 分阶段加载反馈
- 🛡️ **路由鉴权**：`meta.auth` + `LoginGuard` / 路由守卫
- 🌐 **统一请求层**：Axios 拦截器处理 Token、业务 `Result`、Toast
- ⚙️ **环境配置**：开发代理本地 API，生产直连 HTTPS API

---

## 🏗 技术架构

### 技术栈

| 层级 | 技术 |
|---|---|
| 框架 | Vue 3.5（Composition API + `<script setup>`） |
| 语言 | TypeScript |
| 构建 | Vite 8 |
| UI | Ant Design Vue 4 + `@ant-design/icons-vue` |
| 路由 | Vue Router 5（懒加载页面） |
| 状态 | Pinia（`user` / `site` / `category` / `app`） |
| 请求 | Axios |
| 工具 | VueUse、dayjs、lodash-es、Sass |
| 工程化 | unplugin-auto-import、unplugin-vue-components |

### 整体架构

```mermaid
flowchart TB
  subgraph Client["taoke_web · Vue 3 SPA"]
    UI["Pages / Layouts<br/>PC TopNav · Mobile TabBar"]
    Hooks["Hooks<br/>useDevice · useInfiniteList"]
    Stores["Pinia Stores<br/>user · site · category"]
    API["API Layer<br/>axios + interceptors"]
    UI --> Hooks
    UI --> Stores
    UI --> API
  end

  subgraph Backend["taoke_server-main · Spring Boot"]
    AppAPI["/api/** 用户·收藏·订单·动态"]
    TK["/tkapi/** 大淘客代理"]
    ZheProxy["折淘客配置 / 开放接口"]
  end

  subgraph Third["第三方"]
    DTK["大淘客 OpenAPI"]
    ZHE["折淘客 OpenAPI"]
  end

  API -->|JWT Authorization| AppAPI
  API --> TK
  API --> ZheProxy
  TK --> DTK
  ZheProxy --> ZHE
```

### 目录结构

```text
taoke_web/
├── public/
├── src/
│   ├── api/              # 接口封装（dtk / zhe / user / order / resource…）
│   ├── components/       # 通用组件（GoodsCard / GoodsWaterfall / GridMenu…）
│   ├── constants/        # 断点、Tab 路由、全局常量
│   ├── hooks/            # useDevice、useInfiniteList
│   ├── layouts/          # BasicLayout（PC / Mobile 双形态）
│   ├── pages/            # 业务页面（按模块分目录）
│   ├── router/           # 路由表 + 鉴权守卫
│   ├── stores/           # Pinia 状态
│   ├── styles/           # 全局样式
│   └── utils/            # auth / message / format / zhe 工具
├── .env.development      # 本地：空 base + Vite 代理
├── .env.production       # 生产：VITE_API_BASE=自有 HTTPS API
├── vite.config.ts
├── README.md             # 中文文档
└── README.en.md          # English docs
```

### 双端适配策略

| 策略 | 实现 |
|---|---|
| 断点 | `constants/breakpoint.ts`：mobile `< 768`，tablet `< 1200` |
| 设备感知 | `hooks/useDevice.ts`（基于 VueUse `useWindowSize`） |
| 布局差异 | Mobile：底栏 5 Tab；PC：顶栏导航 + 搜索 / 登录 |
| 内容栅格 | 商品列数随宽度变化（`getGoodsColumns`） |
| 原则 | 功能对等，仅交互形态差异；不用 UA 跳转独立 m 站 |

### 数据流要点

1. **启动**：`main.ts` 并行 `user.bootstrap` / `site.loadSite` / `category.loadCategories`
2. **鉴权**：Token 存本地，请求头携带 `Authorization`（无 Bearer 前缀）
3. **业务结果**：后端统一 `Result<T>`（`success` / `state` / `message` / `type`），拦截器统一 Toast
4. **淘客列表**：大淘客返回结构多变，`getDtkList` / `getDtkData` 做兼容解包
5. **折淘客**：开发走 `/zhe-open` 代理；生产可直连开放域名（注意 CORS / Key）

---

## 🛠 快速开始

### 环境要求

- Node.js **18+**（推荐 20 LTS）
- 包管理器：npm / pnpm / yarn 均可

### 安装与开发

```bash
# 进入项目
cd taoke_web

# 安装依赖
npm install
# 或 pnpm install

# 启动开发服（默认 http://localhost:5173）
npm run dev
```

开发环境通过 Vite 代理转发：

| 前缀 | 目标 |
|---|---|
| `/api` `/tkapi` `/pdd` | `http://127.0.0.1:8082`（本地后端） |
| `/zhe-open` `/zhe-open3` | 折淘客开放接口 |

请确保本地已启动 `taoke_server-main`（默认端口 **8082**）。

### 生产构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建结果
npm run typecheck  # Vue / TS 类型检查
```

### 环境变量

| 变量 | 说明 | 开发 | 生产示例 |
|---|---|---|---|
| `VITE_API_BASE` | API 根地址 | 空（走代理） | 自有 HTTPS API 域名 |
| `VITE_APP_TITLE` | 站点标题 | `折扣网` | `折扣网` |

---

## 📦 部署说明

1. `npm run build` 生成 `dist/`
2. 将 `dist` 部署到 Nginx / 宝塔静态站点（如 `www.lingsky.com`）
3. SPA 伪静态示例：

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

4. 确认生产环境 `VITE_API_BASE` 指向可访问的 HTTPS API，并完成跨域 / HTTPS 证书配置

---

## 🗺 主要路由

| 路径 | 说明 | 登录 |
|---|---|---|
| `/home` | 首页 | 否 |
| `/search` | 搜索 | 否 |
| `/goods/:goodsId` | 大淘客商品详情 | 否 |
| `/nine-nine` `/brand` `/rank` `/zhe` `/hao` `/xb` | 频道 | 否 |
| `/topic` | 专题商品 | 否 |
| `/fav` | 收藏 | 是 |
| `/order` | 我的订单 | 是 |
| `/dyn` `/dyn/write` | 动态 / 发布 | 写操作需登录 |
| `/profile` `/setting` | 我的 / 设置 | 设置需登录 |
| `/login` `/register` | 登录 / 注册 | — |

---

## 🎯 实现要点

1. **Vue 3 + Vite**：现代前端栈快速落地业务；冷启动与 HMR 适合中大型 SPA 迭代。
2. **响应式双端**：断点驱动 + Layout 变体，一套代码覆盖 PC / 手机，功能对等、体验按端差异化。
3. **分层清晰**：`pages` 编排 UI，`api` 收敛协议，`stores` 管理跨页状态，`hooks` 抽取复用逻辑。
4. **第三方数据适配**：淘客接口字段不统一，在请求层统一解包，页面只消费标准 `Product` 模型。
5. **鉴权与反馈**：路由级 `auth`、401 自动清 Token、业务失败统一 Toast，降低页面样板代码。

---

## 📄 License

Private / Internal use. 未开源授权前请勿公开分发。

---

<p align="center">
  Made with Vue 3 · Assisted by
  <a href="https://github.com/cursoragent">Cursor Agent</a>
  · Demo:
  <a href="https://www.lingsky.com">https://www.lingsky.com</a>
</p>


