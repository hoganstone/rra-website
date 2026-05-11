# RRA 網站開發流程圖

---

## 1. 整體技術架構

```
瀏覽器（Client）
    │
    │  HTTP Request
    ▼
┌─────────────────────────────────────────┐
│           Vercel Edge Network           │
│  (CDN + Serverless / Nitro Functions)   │
└─────────────────────────────────────────┘
    │
    ├── 靜態資源（CSS / JS）→ CDN 快取直接回應
    │
    └── 動態請求 → Nuxt 3 Nitro Server
                        │
              ┌─────────┴──────────┐
              │                    │
           頁面渲染             API Routes
        (SSR / SPA)          server/api/**
              │                    │
              └─────────┬──────────┘
                        │
                        ▼
              ┌──────────────────┐
              │    Supabase      │
              │  PostgreSQL DB   │
              │  Auth (JWT)      │
              └──────────────────┘
```

---

## 2. 專案目錄結構與職責

```
rra-website/
├── pages/                    # 路由頁面（Nuxt 自動路由）
│   ├── index.vue             # 公開首頁（單頁式）
│   └── admin/                # 後台管理頁面
│       ├── login.vue         # 登入頁
│       ├── index.vue         # 儀表板
│       ├── about.vue         # 關於協會編輯
│       ├── action.vue        # 行動方案編輯
│       ├── impact.vue        # 實際成效編輯
│       ├── pillars.vue       # 核心領域編輯
│       ├── sdg.vue           # SDGs 設定
│       ├── articles.vue      # 文章管理
│       ├── contacts.vue      # 聯絡表單列表
│       ├── members.vue       # 會員管理
│       ├── accounts.vue      # 帳號設定（admin only）
│       └── settings.vue      # 系統設定
│
├── components/
│   ├── public/               # 前台區塊元件
│   │   ├── HeroSection.vue
│   │   ├── AboutSection.vue
│   │   ├── ActionSection.vue
│   │   ├── ImpactSection.vue
│   │   ├── PillarsSection.vue
│   │   ├── NewsSection.vue
│   │   ├── ContactSection.vue
│   │   ├── FooterSection.vue
│   │   ├── Navbar.vue
│   │   └── CarbonCalculator.vue
│   └── ui/                   # shadcn/ui 元件庫
│
├── layouts/
│   ├── default.vue           # 前台 layout（Navbar + Footer）
│   └── admin.vue             # 後台 layout（Sidebar + Header）
│
├── middleware/
│   └── admin.ts              # 路由守衛（未登入 → /admin/login）
│
├── composables/
│   ├── useAdminPermission.ts # 角色權限 composable
│   └── useTheme.ts
│
├── server/api/               # Nitro API Routes
│   ├── about-content.get.ts  # 公開 GET
│   ├── contact.post.ts       # 聯絡表單 POST
│   ├── join.post.ts          # 入會申請 POST
│   └── admin/                # 後台 API（需驗證）
│       ├── about-content.put.ts
│       ├── articles/
│       ├── users/
│       └── role-permissions.get/put.ts
│
├── locales/                  # i18n 翻譯檔
│   ├── zh-TW.json
│   ├── en.json
│   └── ja.json
│
├── supabase/
│   └── schema.sql            # 資料庫 schema + RLS policies
│
└── nuxt.config.ts            # 全域設定（modules / i18n / nitro）
```

---

## 3. 頁面請求流程

### 3a. 公開前台（`/`）

```
使用者進入 /
    │
    ▼
default layout 載入（Navbar.vue）
    │
    ▼
pages/index.vue 渲染各 Section 元件
    │
    ├── useFetch('/api/about-content')   ──→ Supabase site_content
    ├── useFetch('/api/action-content')  ──→ Supabase site_content
    ├── useFetch('/api/impact-content')  ──→ Supabase site_content
    ├── useFetch('/api/pillars-content') ──→ Supabase site_content
    ├── useFetch('/api/sdg-settings')    ──→ Supabase site_settings
    └── useFetch('/api/articles')        ──→ Supabase articles
    │
    ▼
computed：DB 有值用 DB，否則 fallback 到 i18n 翻譯
    │
    ▼
渲染完成，語系由 cookie（rra_locale）或瀏覽器自動偵測
```

### 3b. 後台管理（`/admin/*`）

```
使用者進入 /admin/about
    │
    ▼
middleware/admin.ts
    ├── useSupabaseUser() 有值？
    │       ├── 是 → 繼續
    │       └── 否 → navigateTo('/admin/login')
    │
    ▼
admin layout 載入（Sidebar + Header）
    │
    ├── useAdminPermission()
    │       ├── 取得 user.user_metadata.role
    │       ├── useFetch('/api/admin/role-permissions')
    │       └── can(feature, action) 決定 UI 權限
    │
    ▼
pages/admin/about.vue
    │
    ├── useFetch('/api/about-content')   → 讀取現有內容填入表單
    └── watchEffect → DB 資料回填 form ref
    │
    ▼
使用者編輯後按「儲存」
    │
    ▼
$fetch('/api/admin/about-content', { method: 'PUT', body: form.value })
    │
    ▼
server/api/admin/about-content.put.ts
    ├── getSupabaseAdmin()（使用 Service Key）
    └── supabase.from('site_content').upsert(...)
```

---

## 4. 認證流程

```
/admin/login
    │
    ▼
使用者輸入 Email / Password
    │
    ▼
supabase.auth.signInWithPassword()
    │
    ├── 成功 → Supabase 回傳 JWT Session
    │       → Cookie 儲存 Session
    │       → navigateTo('/admin')
    │
    └── 失敗 → 顯示錯誤訊息
                │
                ▼
            POST /api/admin/login-log（記錄失敗嘗試）
```

---

## 5. API Routes 分類

```
server/api/
│
├── 公開 API（無需驗證）
│   ├── GET  /api/about-content
│   ├── GET  /api/action-content
│   ├── GET  /api/impact-content
│   ├── GET  /api/pillars-content
│   ├── GET  /api/sdg-settings
│   ├── GET  /api/articles
│   ├── POST /api/contact          ← 聯絡表單
│   └── POST /api/join             ← 入會申請
│
└── 後台 API（需 Supabase Service Key）
    ├── GET  /api/admin/stats
    ├── GET  /api/admin/contacts
    ├── GET  /api/admin/members
    ├── PUT  /api/admin/about-content
    ├── PUT  /api/admin/action-content
    ├── PUT  /api/admin/impact-content
    ├── PUT  /api/admin/pillars-content
    ├── PUT  /api/admin/sdg-settings
    ├── GET/POST/PUT/DELETE  /api/admin/articles/*
    ├── GET/POST/PUT/DELETE  /api/admin/users/*
    ├── GET/PUT  /api/admin/role-permissions
    └── GET/POST/PATCH  /api/admin/login-log*
```

---

## 6. 資料庫主要資料表

```
Supabase PostgreSQL
│
├── contacts          # 聯絡表單填寫紀錄
├── members           # 入會申請紀錄
├── articles          # 新聞 / 文章
├── site_content      # 各區塊多語系內容（JSON）
│   └── key: 'about' | 'action' | 'impact' | 'pillars'
├── site_settings     # 全域設定
│   └── key: 'sdg_settings' | 'role_permissions'
└── login_logs        # 登入紀錄（成功 / 失敗）
```

---

## 7. 多語系（i18n）流程

```
語系偵測順序：
Cookie（rra_locale）→ 瀏覽器 Accept-Language → 預設 zh-TW

元件內文字優先順序：
DB site_content[locale] → locales/{locale}.json（fallback）

切換語系：
useI18n().locale.value = 'en'
→ Cookie 更新
→ 所有 computed 自動重新計算
→ 畫面即時更新（無需重新整理）
```

---

## 8. 部署流程

```
本地開發
    │  git push
    ▼
GitHub main branch
    │  Vercel GitHub Integration 自動觸發
    ▼
Vercel Build
    ├── npm run build
    ├── Nuxt → Nitro（preset: 'vercel'）
    └── 輸出 .output/
    │
    ▼
Vercel Deploy
    ├── 靜態資源 → CDN
    ├── Server Routes → Serverless Functions
    └── 環境變數從 Vercel Dashboard 注入
            ├── NUXT_PUBLIC_SUPABASE_URL
            ├── NUXT_PUBLIC_SUPABASE_KEY
            └── NUXT_SUPABASE_SERVICE_KEY
```

---

## 9. 角色權限矩陣

| 功能 | admin | editor | viewer |
|------|-------|--------|--------|
| 聯絡表單 | 編輯 | 編輯 | 檢視 |
| 會員管理 | 編輯 | 檢視 | 檢視 |
| 文章管理 | 編輯 | 編輯 | 檢視 |
| 核心領域 | 編輯 | 編輯 | 檢視 |
| SDGs 設定 | 編輯 | 編輯 | 檢視 |
| 實際成效 | 編輯 | 編輯 | 檢視 |
| 行動方案 | 編輯 | 編輯 | 檢視 |
| 系統設定 | 編輯 | 檢視 | 檢視 |
| 帳號設定 | 編輯 | 無    | 無    |

權限儲存於 Supabase `site_settings.role_permissions`，可從後台動態調整。
