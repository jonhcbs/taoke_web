# Discount Mall · Web Storefront

<p align="center">
  <strong>Discount Mall</strong> — Affiliate coupon shopping web app<br/>
  Vue 3 · TypeScript · Vite · Ant Design Vue · Responsive (PC & Mobile)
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
  <a href="https://www.lingsky.com"><img alt="Live Demo" src="https://img.shields.io/badge/🌐%20Live%20Demo-www.lingsky.com-1677ff?style=for-the-badge" /></a>
</p>

---

## ✨ Overview

A **consumer-facing web mall** for **affiliate / coupon shopping**:

- Product & coupon data come from **Dataoke / ZheTaoke** open APIs (proxied by our backend)
- Auth, favorites, orders, and community posts use our **Spring Boot API**
- **One codebase** serves both **PC and mobile browsers** (responsive layout — not two sites)

| | |
|---|---|
| 🖥️ Live site | [https://www.lingsky.com](https://www.lingsky.com) |
| 📱 Dual layout | Mobile bottom tabs + PC top navigation |
| 🔌 API | Private HTTPS API (Spring Boot / Kotlin; not publicly listed) |
| 🎛️ Admin | Separate `taoke_server_admin` project (URL not publicly listed) |

---

## 🚀 Live Demo

| Surface | URL | Notes |
|---|---|---|
| Storefront | [https://www.lingsky.com](https://www.lingsky.com) | Home feed, carousel, grid entries |

> Try Chrome / Edge / mobile Safari / WeChat in-app browser. Resize the window to verify PC ↔ mobile layout switching.

---

## 🧩 Features

### Shopping
- 🏠 **Home** — topics carousel, grid menu, category tabs, infinite waterfall
- 🔍 **Search** — full-site product search
- 📦 **Product detail** — coupon price, shop info, link convert / Taobao password
- 🏷️ **Channels** — 9.9 free shipping, brands, ranking, extra discounts, daily deals, deal tips
- 🧾 **Topics** — ZheTaoke topic products (with sid / pid)

### User & community
- 🔐 **Auth** — account / email login; register password policy synced with backend
- ❤️ **Favorites** — save / unsave when logged in
- 📋 **Orders** — commission orders by Taobao channel relation
- 📝 **Posts** — browse by category, detail, create post
- 👤 **Profile** — settings, profile edit, order entry

### Engineering
- 📐 **Responsive dual UX** — `useDevice` + breakpoints (768 / 1200)
- ♻️ **Infinite scroll** — IntersectionObserver with staged loading UX
- 🛡️ **Route guards** — `meta.auth` + `LoginGuard`
- 🌐 **Unified HTTP layer** — Axios interceptors for token, `Result`, toasts
- ⚙️ **Env-aware** — local Vite proxy; production HTTPS API base

---

## 🏗 Architecture

### Stack

| Layer | Choice |
|---|---|
| Framework | Vue 3.5 (Composition API + `<script setup>`) |
| Language | TypeScript |
| Build | Vite 8 |
| UI | Ant Design Vue 4 + icons |
| Router | Vue Router 5 (lazy pages) |
| State | Pinia (`user` / `site` / `category` / `app`) |
| HTTP | Axios |
| Utils | VueUse, dayjs, lodash-es, Sass |
| DX | unplugin-auto-import, unplugin-vue-components |

### System diagram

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
    AppAPI["/api/** users · favorites · orders · posts"]
    TK["/tkapi/** Dataoke proxy"]
    ZheProxy["ZheTaoke config / open APIs"]
  end

  subgraph Third["Third parties"]
    DTK["Dataoke OpenAPI"]
    ZHE["ZheTaoke OpenAPI"]
  end

  API -->|JWT Authorization| AppAPI
  API --> TK
  API --> ZheProxy
  TK --> DTK
  ZheProxy --> ZHE
```

### Project structure

```text
taoke_web/
├── src/
│   ├── api/           # HTTP modules
│   ├── components/    # Shared UI
│   ├── constants/     # Breakpoints, tab routes
│   ├── hooks/         # useDevice, useInfiniteList
│   ├── layouts/       # BasicLayout (PC / Mobile)
│   ├── pages/         # Feature pages
│   ├── router/        # Routes + auth
│   ├── stores/        # Pinia
│   ├── styles/
│   └── utils/
├── .env.development
├── .env.production
├── vite.config.ts
├── README.md          # Chinese
└── README.en.md       # English
```

### Responsive strategy

| Concern | Approach |
|---|---|
| Breakpoints | mobile `< 768`, tablet `< 1200` |
| Device hook | `useDevice` via VueUse `useWindowSize` |
| Chrome UX | Mobile bottom 5 tabs; PC top nav + search / login |
| Grid | Product columns scale with viewport |
| Principle | Feature parity; layout differs; no separate `m.` site |

### Data flow highlights

1. **Boot** — parallel user / site / category bootstrap in `main.ts`
2. **Auth** — token in local storage; `Authorization` header without `Bearer` prefix
3. **API result** — unified `Result<T>`; interceptor-driven toasts
4. **Affiliate lists** — normalize inconsistent Dataoke payloads in `getDtkList` / `getDtkData`
5. **ZheTaoke** — `/zhe-open` proxy in dev; direct open URL possible in prod (CORS / keys)

---

## 🛠 Getting started

### Requirements

- Node.js **18+** (20 LTS recommended)
- npm / pnpm / yarn

### Develop

```bash
cd taoke_web
npm install
npm run dev   # http://localhost:5173
```

Vite proxies:

| Prefix | Target |
|---|---|
| `/api` `/tkapi` `/pdd` | `http://127.0.0.1:8082` |
| `/zhe-open` `/zhe-open3` | ZheTaoke open APIs |

Start `taoke_server-main` locally on port **8082**.

### Build

```bash
npm run build
npm run preview
npm run typecheck
```

### Environment variables

| Variable | Purpose | Dev | Prod example |
|---|---|---|---|
| `VITE_API_BASE` | API root | empty (proxy) | private HTTPS API origin |
| `VITE_APP_TITLE` | Document title | `折扣网` | `折扣网` |

---

## 📦 Deployment

1. `npm run build` → `dist/`
2. Deploy `dist` to Nginx / Baota static hosting (e.g. `www.lingsky.com`)
3. SPA fallback:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

4. Point `VITE_API_BASE` at the HTTPS API and configure CORS / TLS

---

## 🗺 Key routes

| Path | Description | Auth |
|---|---|---|
| `/home` | Home | No |
| `/search` | Search | No |
| `/goods/:goodsId` | Product detail | No |
| `/nine-nine` `/brand` `/rank` `/zhe` `/hao` `/xb` | Channels | No |
| `/fav` | Favorites | Yes |
| `/order` | Orders | Yes |
| `/dyn` `/dyn/write` | Community | Write requires login |
| `/profile` `/setting` | Profile / settings | Settings require login |
| `/login` `/register` | Auth | — |

---

## 🎯 Implementation notes

1. **Vue 3 + Vite** — modern stack for fast delivery; strong cold start and HMR for SPA iteration.
2. **One responsive codebase** — breakpoint-driven layout variants for PC and mobile with feature parity.
3. **Clear layers** — pages orchestrate UI; `api` owns protocol; stores hold cross-page state; hooks reuse logic.
4. **Third-party adaptation** — normalize inconsistent affiliate payloads at the request layer into a standard `Product` model.
5. **Auth & feedback** — route-level `auth`, auto token clear on 401, and centralized toasts to cut page boilerplate.

---

## 📄 License

Private / internal use. Do not redistribute without permission.

---

<p align="center">
  Built with Vue 3 · Assisted by
  <a href="https://github.com/cursoragent">Cursor Agent</a>
  · Demo:
  <a href="https://www.lingsky.com">https://www.lingsky.com</a>
</p>
