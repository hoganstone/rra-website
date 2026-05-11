# RRA 資源再生協會網站 — 技術文件

> 版本：1.0 | 最後更新：2026-03-29 | 框架：Nuxt 3 | 部署：Vercel

---

## 目錄

1. [專案概覽](#1-專案概覽)
2. [技術堆疊](#2-技術堆疊)
3. [目錄結構](#3-目錄結構)
4. [環境變數](#4-環境變數)
5. [資料庫設計](#5-資料庫設計)
6. [API 端點文件](#6-api-端點文件)
7. [前台頁面與元件](#7-前台頁面與元件)
8. [後台管理系統](#8-後台管理系統)
9. [多語系（i18n）](#9-多語系i18n)
10. [權限管理系統](#10-權限管理系統)
11. [CMS 動態內容架構](#11-cms-動態內容架構)
12. [部署流程](#12-部署流程)
13. [常見問題排查](#13-常見問題排查)

---

## 1. 專案概覽

**資源再生協會（RRA）** 官方網站，提供永續發展、CSR、ESG、循環經濟等相關資訊展示，並附有完整後台內容管理系統（CMS）。

### 核心功能

| 類別 | 功能 |
|------|------|
| 前台 | 多語系響應式網站（繁中／英文／日文） |
| CMS | 所有區塊文字、圖片、圖示皆可從後台編輯 |
| 後台 | 文章管理、聯絡表單、會員管理 |
| 認證 | Supabase Auth 電子郵件登入 |
| 權限 | 三角色 RBAC（管理者／編輯人員／參觀者） |

---

## 2. 技術堆疊

### 前端

| 技術 | 版本 | 用途 |
|------|------|------|
| Nuxt 3 | ^3.13.2 | SSR 框架 |
| Vue 3 | ^3.5.11 | UI 框架 |
| TypeScript | — | 型別安全 |
| Tailwind CSS | ^6.12.0 | 樣式 |
| shadcn-nuxt | ^0.10.4 | UI 元件庫 |
| Lucide Vue Next | ^0.441.0 | 圖示庫 |
| GSAP | ^3.12.5 | 動畫 |
| VueUse | ^11.1.0 | 工具 Composables |

### 後端

| 技術 | 版本 | 用途 |
|------|------|------|
| Nitro | 2.13.2 | 伺服器引擎 |
| @nuxtjs/supabase | ^1.3.5 | Supabase 整合 |
| Supabase | — | PostgreSQL 資料庫 + 認證 |

### 國際化

| 技術 | 版本 | 用途 |
|------|------|------|
| @nuxtjs/i18n | ^10.2.4 | 多語系框架 |
| i18n/locales/*.json | — | 語言資源檔 |

### 部署

| 技術 | 用途 |
|------|------|
| Vercel | 靜態 + 無伺服器部署 |
| GitHub | 版本控制（hogan-sh/rra-website） |

---

## 3. 目錄結構

```
rra-website/
├── assets/
│   └── css/
│       └── main.css              # 全域自訂樣式（scroll-reveal、badge-eco 等）
├── components/
│   └── public/
│       ├── Navbar.vue            # 導覽列 + 語言切換
│       ├── HeroSection.vue       # 首頁英雄區塊
│       ├── AboutSection.vue      # 關於協會
│       ├── PillarsSection.vue    # 四大核心領域 + SDGs
│       ├── CarbonCalculator.vue  # 碳足跡試算器
│       ├── NewsSection.vue       # 最新消息
│       ├── ImpactSection.vue     # 實際成效
│       ├── ActionSection.vue     # 行動方案
│       ├── ContactSection.vue    # 聯繫我們
│       └── FooterSection.vue     # 頁尾
├── composables/
│   ├── useAdminPermission.ts     # RBAC 權限管理
│   ├── useScrollReveal.ts        # 捲動動畫
│   └── useCounter.ts             # 計數工具
├── i18n/
│   └── locales/
│       ├── zh-TW.json            # 繁體中文
│       ├── en.json               # 英文
│       └── ja.json               # 日文
├── layouts/
│   ├── default.vue               # 前台佈局
│   └── admin.vue                 # 後台佈局（側邊欄 + 權限導覽）
├── middleware/
│   └── admin.ts                  # 後台路由守衛
├── pages/
│   ├── index.vue                 # 前台首頁
│   ├── test-auth.vue             # 認證測試頁
│   └── admin/
│       ├── index.vue             # 儀表板
│       ├── login.vue             # 登入頁
│       ├── about.vue             # 關於協會編輯
│       ├── articles.vue          # 文章管理
│       ├── contacts.vue          # 聯絡表單管理
│       ├── members.vue           # 會員管理
│       ├── pillars.vue           # 核心領域編輯
│       ├── sdg.vue               # SDGs 設定
│       ├── impact.vue            # 實際成效編輯
│       ├── action.vue            # 行動方案編輯
│       ├── accounts.vue          # 帳號設定
│       └── settings.vue          # 系統設定
├── server/
│   ├── api/
│   │   ├── about-content.get.ts
│   │   ├── action-content.get.ts
│   │   ├── articles.get.ts
│   │   ├── contact.post.ts
│   │   ├── debug.get.ts
│   │   ├── impact-content.get.ts
│   │   ├── join.post.ts
│   │   ├── pillars-content.get.ts
│   │   ├── sdg-settings.get.ts
│   │   └── admin/
│   │       ├── about-content.put.ts
│   │       ├── action-content.put.ts
│   │       ├── articles-list.get.ts
│   │       ├── contacts.get.ts
│   │       ├── impact-content.put.ts
│   │       ├── members.get.ts
│   │       ├── pillars-content.put.ts
│   │       ├── role-permissions.get.ts
│   │       ├── role-permissions.put.ts
│   │       ├── sdg-settings.put.ts
│   │       ├── seed-articles.post.ts
│   │       ├── stats.get.ts
│   │       ├── users-list.get.ts
│   │       ├── articles/
│   │       │   ├── index.post.ts
│   │       │   ├── [id].put.ts
│   │       │   └── [id].delete.ts
│   │       └── users/
│   │           ├── index.post.ts
│   │           ├── [id].put.ts
│   │           └── [id].delete.ts
│   └── utils/
│       └── supabase.ts           # Admin Supabase client
├── supabase/
│   └── schema.sql                # 資料庫 Schema
├── nuxt.config.ts                # Nuxt 設定
├── tailwind.config.js            # Tailwind 設定
├── vercel.json                   # Vercel 部署設定
└── TECHNICAL_DOCS.md             # 本文件
```

---

## 4. 環境變數

在 Vercel Dashboard → Project → Settings → Environment Variables 設定：

| 變數名稱 | 必填 | 說明 |
|---------|------|------|
| `SUPABASE_URL` | ✅ | Supabase 專案 URL |
| `NUXT_SUPABASE_SERVICE_KEY` | ✅ | 服務端 Service Role Key（私密，僅伺服器使用） |
| `NUXT_PUBLIC_SUPABASE_URL` | ✅ | 前端 Supabase URL |
| `NUXT_PUBLIC_SUPABASE_KEY` | ✅ | 前端 Anon Key（公開） |

> **安全注意事項**：`NUXT_SUPABASE_SERVICE_KEY` 擁有完整資料庫存取權限，絕對不能暴露在前端程式碼或版本控制中。

### 本機開發（.env 檔案，勿提交至 git）

```env
SUPABASE_URL=https://your-project.supabase.co
NUXT_SUPABASE_SERVICE_KEY=eyJhbGci...
NUXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NUXT_PUBLIC_SUPABASE_KEY=eyJhbGci...
```

---

## 5. 資料庫設計

### 5.1 資料表總覽

| 資料表 | 用途 |
|--------|------|
| `contacts` | 聯絡表單提交記錄 |
| `members` | 會員申請記錄 |
| `articles` | 文章／最新消息 |
| `site_settings` | CMS 動態內容（key-value） |
| `auth.users` | Supabase 內建認證使用者 |

### 5.2 contacts（聯絡表單）

```sql
CREATE TABLE contacts (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  org_type    VARCHAR(50),                                    -- enterprise | individual | government | npo | academic
  topic       VARCHAR(100),
  message     TEXT NOT NULL,
  status      VARCHAR(20) DEFAULT 'pending'                   -- pending | replied | archived
              CHECK (status IN ('pending', 'replied', 'archived')),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

**索引：** `status`、`created_at DESC`、`email`

**RLS 策略：**
- `anon` + `authenticated`：可 INSERT（公開表單提交）
- `authenticated`：可 SELECT、UPDATE、DELETE（後台管理員）

### 5.3 members（會員）

```sql
CREATE TABLE members (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name         VARCHAR(100) NOT NULL,
  email        VARCHAR(255) NOT NULL UNIQUE,
  phone        VARCHAR(20),
  member_type  VARCHAR(20) DEFAULT '個人會員'
               CHECK (member_type IN ('個人會員', '企業會員', '政府機構')),
  status       VARCHAR(20) DEFAULT 'active'
               CHECK (status IN ('active', 'inactive', 'pending')),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
```

**索引：** `member_type`、`status`、`created_at DESC`

**RLS 策略：**
- `anon` + `authenticated`：可 INSERT（公開加入申請）
- `authenticated`：可 SELECT、UPDATE、DELETE

### 5.4 articles（文章）

```sql
CREATE TABLE articles (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       VARCHAR(300) NOT NULL,
  excerpt     TEXT,
  content     TEXT,
  published   BOOLEAN DEFAULT FALSE,
  cover_url   TEXT,
  tags        TEXT[],
  author_id   UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
```

**索引：** `published`、`created_at DESC`

**RLS 策略：**
- `anon`：可 SELECT（僅 `published = true`）
- `authenticated`：完整 CRUD 存取

### 5.5 site_settings（CMS 動態內容）

Key-Value 結構，儲存各區塊的多語系 JSON 內容：

| key | 說明 |
|-----|------|
| `about_content` | 關於協會區塊內容 |
| `pillars_content` | 四大核心領域內容 |
| `sdg_blocks` | SDG 方塊設定（編號 + 顏色） |
| `impact_content` | 實際成效區塊內容 |
| `action_content` | 行動方案區塊內容 |
| `role_permissions` | 角色權限設定 |

> **注意**：`site_settings` 資料表需手動在 Supabase SQL Editor 建立（Schema 未包含，可用以下 SQL）：
> ```sql
> CREATE TABLE site_settings (
>   key   TEXT PRIMARY KEY,
>   value JSONB NOT NULL
> );
> ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
> CREATE POLICY "site_settings_read_all" ON site_settings FOR SELECT USING (true);
> CREATE POLICY "site_settings_admin_write" ON site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
> ```

---

## 6. API 端點文件

### 6.1 公開端點（無需認證）

| 方法 | 路徑 | 說明 |
|------|------|------|
| `GET` | `/api/about-content` | 取得「關於協會」區塊內容 |
| `GET` | `/api/action-content` | 取得「行動方案」區塊內容 |
| `GET` | `/api/impact-content` | 取得「實際成效」區塊內容 |
| `GET` | `/api/pillars-content` | 取得「四大核心領域」內容 |
| `GET` | `/api/sdg-settings` | 取得 SDG 方塊設定 |
| `GET` | `/api/articles` | 取得已發布文章（最多 9 篇，依日期排序） |
| `POST` | `/api/contact` | 提交聯絡表單 |
| `POST` | `/api/join` | 提交會員申請 |
| `GET` | `/api/debug` | 檢查環境變數設定狀態 |

#### 回應格式範例（`/api/about-content`）

```json
{
  "zh-TW": {
    "badge": "關於協會",
    "title1": "連結產業與環境的",
    "title2": "永續橋樑",
    "desc1": "...",
    "desc2": "...",
    "certifications": ["ISO 14001認證", "聯合國夥伴關係", "GRI 準則"],
    "timeline": [
      { "year": "2015", "desc": "協會成立..." }
    ],
    "image_url": "https://...",
    "established_year": "2015",
    "award_title": "年度最佳",
    "award_sub": "永續組織獎",
    "sdg_title": "SDGs 對齊",
    "sdg_numbers": [7, 11, 12, 13, 17]
  },
  "en": { "..." },
  "ja": { "..." }
}
```

### 6.2 後台管理端點（需 Supabase 認證 Session）

所有後台 API 使用 `getSupabaseAdmin()` 以 Service Role Key 存取，繞過 RLS。

#### 內容管理

| 方法 | 路徑 | 說明 |
|------|------|------|
| `PUT` | `/api/admin/about-content` | 更新「關於協會」內容 |
| `PUT` | `/api/admin/action-content` | 更新「行動方案」內容 |
| `PUT` | `/api/admin/impact-content` | 更新「實際成效」內容 |
| `PUT` | `/api/admin/pillars-content` | 更新「四大核心領域」內容 |
| `PUT` | `/api/admin/sdg-settings` | 更新 SDG 方塊設定 |

所有內容更新 API 使用 Supabase `upsert`（`onConflict: 'key'`），不存在時新增，存在時更新。

#### 文章管理

| 方法 | 路徑 | 說明 |
|------|------|------|
| `GET` | `/api/admin/articles-list` | 取得所有文章（含草稿） |
| `POST` | `/api/admin/articles` | 新增文章 |
| `PUT` | `/api/admin/articles/:id` | 更新文章 |
| `DELETE` | `/api/admin/articles/:id` | 刪除文章 |
| `POST` | `/api/admin/seed-articles` | 寫入 5 篇範例文章 |

#### 聯絡與會員管理

| 方法 | 路徑 | 說明 |
|------|------|------|
| `GET` | `/api/admin/contacts` | 取得聯絡表單（支援 status 過濾、分頁） |
| `GET` | `/api/admin/members` | 取得會員清單（支援 type 過濾、分頁） |
| `GET` | `/api/admin/stats` | 儀表板統計（會員數、待處理聯絡數等） |

#### 使用者與權限管理

| 方法 | 路徑 | 說明 |
|------|------|------|
| `GET` | `/api/admin/users-list` | 列出所有後台使用者 |
| `POST` | `/api/admin/users` | 新增後台使用者 |
| `PUT` | `/api/admin/users/:id` | 更新使用者（Email、密碼、角色） |
| `DELETE` | `/api/admin/users/:id` | 刪除使用者 |
| `GET` | `/api/admin/role-permissions` | 取得角色權限設定 |
| `PUT` | `/api/admin/role-permissions` | 更新角色權限設定 |

---

## 7. 前台頁面與元件

### 7.1 頁面結構（pages/index.vue）

```
首頁（/）
├── <PublicNavbar>
├── <PublicHeroSection>
├── <PublicAboutSection>
├── <PublicPillarsSection>
├── <PublicCarbonCalculator>
├── <PublicNewsSection>
├── <PublicImpactSection>
├── <PublicActionSection>
├── <PublicContactSection>
└── <PublicFooterSection>
```

### 7.2 元件說明

| 元件 | Section ID | CMS 來源 | 說明 |
|------|-----------|---------|------|
| `Navbar.vue` | — | — | 導覽列，語言切換（cookie 儲存） |
| `HeroSection.vue` | `#home` | locale 檔案 | 動畫背景、統計數字、CTA 按鈕 |
| `AboutSection.vue` | `#about` | `/api/about-content` | 文字、認證、里程碑、主圖、浮動卡片 |
| `PillarsSection.vue` | `#pillars` | `/api/pillars-content` + `/api/sdg-settings` | 4 卡片 + SDG 方塊 |
| `CarbonCalculator.vue` | `#carbon` | locale 檔案 | 試算工具（純前端計算） |
| `NewsSection.vue` | `#news` | `/api/articles` | 文章列表 + 閱讀 Modal |
| `ImpactSection.vue` | `#impact` | `/api/impact-content` | 統計數字、專案圖片、合作夥伴 |
| `ActionSection.vue` | `#action` | `/api/action-content` | 3 方案卡片 + 加入 Modal |
| `ContactSection.vue` | `#contact` | locale 檔案 | 聯絡表單 + 資訊 |
| `FooterSection.vue` | — | locale 檔案 | 頁尾 |

### 7.3 資料取得模式

所有元件一律使用 `useFetch`（SSR 安全）：

```typescript
// ✅ 正確：SSR + Client 兩端皆可執行
const { data } = await useFetch('/api/about-content', { default: () => null })
watchEffect(() => { if (data.value) dbContent.value = data.value })

// ❌ 錯誤：onMounted 僅在 Client 端執行，SSR 時資料為空
onMounted(async () => {
  data.value = await $fetch('/api/about-content') // 不要這樣做
})
```

### 7.4 動態 CSS Class 處理

由於 Tailwind CSS 在建置時進行 purge，動態組合的 class 字串不會被保留。所有顏色相關 class 必須使用靜態 Map：

```typescript
// ✅ 正確：完整 class 字串儲存在 Map 中
const THEME_MAP = {
  blue:   { bg: 'bg-blue-50', iconColor: 'text-blue-500', ... },
  green:  { bg: 'bg-eco-light', iconColor: 'text-eco-green', ... },
}

// ❌ 錯誤：動態組合 class 字串，建置後會消失
`:class="\`bg-${color}-50\`"`
```

---

## 8. 後台管理系統

### 8.1 路由保護

**`middleware/admin.ts`**：所有 `/admin/*` 路由皆套用此 middleware：

```typescript
export default defineNuxtRouteMiddleware(async (to) => {
  const user = useSupabaseUser()
  if (to.path === '/admin/login') {
    if (user.value) return navigateTo('/admin')
    return
  }
  if (to.path.startsWith('/admin')) {
    if (!user.value) return navigateTo('/admin/login')
  }
})
```

### 8.2 後台頁面功能

| 路由 | 頁面 | 功能 |
|------|------|------|
| `/admin` | 儀表板 | 統計卡片、最新聯絡、會員分布圖 |
| `/admin/login` | 登入 | Email + 密碼認證 |
| `/admin/about` | 關於協會 | 三語編輯、認證標章、里程碑、主圖、SDG 卡片 |
| `/admin/articles` | 文章管理 | CRUD、發布切換、封面圖、標籤 |
| `/admin/contacts` | 聯絡表單 | 查看、狀態更新（待處理/已回覆/封存） |
| `/admin/members` | 會員管理 | 查看、篩選、新增 |
| `/admin/pillars` | 核心領域 | 三語編輯、圖示選擇、色系、條列項目 |
| `/admin/sdg` | SDGs 設定 | 8 個方塊的編號 + 背景顏色 |
| `/admin/impact` | 實際成效 | 三語編輯、統計卡片、專案圖片、合作夥伴 |
| `/admin/action` | 行動方案 | 三語編輯、3 方案卡片設定 |
| `/admin/accounts` | 帳號設定 | 使用者 CRUD、角色指定、權限設定表格 |
| `/admin/settings` | 系統設定 | 更改密碼 |

### 8.3 後台佈局（layouts/admin.vue）

- 固定側邊欄（寬 256px），行動版可收合
- 使用 `useAdminPermission()` 依角色動態顯示／隱藏側邊欄項目
- 「無權限」的頁面項目自動隱藏
- 「僅檢視」的頁面顯示 "檢視" 小標籤
- 進入僅檢視頁面時，頂部顯示黃色「檢視模式」提示列
- 左下角顯示當前使用者 Email 及角色名稱

---

## 9. 多語系（i18n）

### 設定（nuxt.config.ts）

```typescript
i18n: {
  locales: [
    { code: 'zh-TW', file: 'zh-TW.json' },
    { code: 'en',    file: 'en.json'    },
    { code: 'ja',    file: 'ja.json'    },
  ],
  defaultLocale: 'zh-TW',
  langDir: 'locales/',           // 相對於 i18n/ 目錄
  strategy: 'no_prefix',        // URL 不加語言前綴
  lazy: true,                   // 按需載入語言檔
  detectBrowserLanguage: {
    useCookie: true,
    cookieKey: 'rra_locale',
  },
}
```

> **注意**：`langDir` 的路徑在 @nuxtjs/i18n v10 中相對於 `i18n/` 子目錄，因此實際語言檔位於 `i18n/locales/*.json`。

### 使用規則

```typescript
const { t, tm, locale } = useI18n()

// ✅ t() 用於字串型別 key
t('about.badge')         // → "關於協會"

// ✅ tm() 用於陣列或物件型別 key
tm('pillars.sdg_labels') as string[]   // → ["可負擔能源", ...]

// ❌ 不要用 t() 取陣列，會回傳 "[object Object]"
t('pillars.sustainability.items')  // 錯誤用法
```

### 注意事項

| 問題 | 原因 | 解法 |
|------|------|------|
| `@` 符號在 value 中 | Vue i18n 解析為 linked message | 移出 JSON，直接寫在 template |
| HTML 標籤在 value 中 | unplugin-vue-i18n 拒絕 | 拆成多個 key 用 template literal 組合 |
| 陣列 key 回傳亂碼 | `t()` 只回傳字串 | 改用 `tm()` |

---

## 10. 權限管理系統

### 角色定義

| 角色 | 說明 |
|------|------|
| `admin`（管理者） | 完整存取所有功能，包含帳號管理 |
| `editor`（編輯人員） | 可編輯內容，無法管理帳號與部分設定 |
| `viewer`（參觀者） | 唯讀，無法修改任何內容 |

### 預設權限矩陣

| 功能 | 管理者 | 編輯人員 | 參觀者 |
|------|--------|----------|--------|
| 聯絡表單 | 編輯 | 編輯 | 檢視 |
| 會員管理 | 編輯 | 檢視 | 檢視 |
| 文章管理 | 編輯 | 編輯 | 檢視 |
| 核心領域 | 編輯 | 編輯 | 檢視 |
| SDGs 設定 | 編輯 | 編輯 | 檢視 |
| 實際成效 | 編輯 | 編輯 | 檢視 |
| 行動方案 | 編輯 | 編輯 | 檢視 |
| 系統設定 | 編輯 | 檢視 | 檢視 |
| 帳號設定 | 編輯 | 無權限 | 無權限 |

> 權限設定儲存於 `site_settings.role_permissions`，可從後台「帳號設定 → 角色權限設定」修改。

### 實作方式

```typescript
// composables/useAdminPermission.ts
const { can, permFor, currentRole } = useAdminPermission()

// 檢查是否可編輯
can('articles', 'edit')   // true / false

// 取得某功能的權限等級
permFor('settings')       // 'edit' | 'view' | 'none'

// 當前使用者角色
currentRole.value          // 'admin' | 'editor' | 'viewer'
```

角色儲存於 Supabase Auth `user_metadata.role`，透過後台 Admin API 設定：

```typescript
supabase.auth.admin.updateUserById(id, {
  user_metadata: { role: 'editor' }
})
```

---

## 11. CMS 動態內容架構

### 架構模式

每個可編輯的前台區塊遵循相同的資料流：

```
前台元件
  └─ useFetch('/api/{section}-content')
       └─ server/api/{section}-content.get.ts
            └─ Supabase: SELECT value FROM site_settings WHERE key = '{section}_content'

後台編輯頁
  └─ $fetch('/api/admin/{section}-content', { method: 'PUT', body: form })
       └─ server/api/admin/{section}-content.put.ts
            └─ Supabase: UPSERT INTO site_settings (key, value) ...
```

### 內容 Schema 範例（about_content）

```typescript
type LangData = {
  badge: string
  title1: string
  title2: string
  desc1: string
  desc2: string
  certifications: string[]
  timeline: { year: string; desc: string }[]
  image_url: string
  established_year: string
  award_title: string
  award_sub: string
  sdg_title: string
  sdg_numbers: number[]
}

// 儲存格式：Record<語言代碼, LangData>
type ContentDB = {
  'zh-TW': LangData
  'en': LangData
  'ja': LangData
}
```

### Fallback 策略

DB 無資料時自動回退到 locale 檔案：

```typescript
const sectionBadge = computed(() =>
  lang.value?.badge ?? t('about.badge')  // DB 優先，無資料時用 i18n
)
```

---

## 12. 部署流程

### 自動部署（建議）

1. 程式碼變更 → Push 到 GitHub `main` 分支
2. Vercel 偵測 Push → 自動觸發建置
3. 建置完成 → 自動上線至 `rra-website.vercel.app`

### 手動部署（Vercel CLI）

```bash
cd D:/RAG/rra-website
npx vercel --prod
```

### 手動 Git Push

```bash
cd D:/RAG/rra-website
git add .
git commit -m "描述變更內容"
git push origin main
```

> 首次 Push 需設定 PAT（Personal Access Token）：
> ```bash
> git remote set-url origin https://{username}:{token}@github.com/hogan-sh/rra-website.git
> ```

### 建置設定（vercel.json）

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".output/public",
  "framework": "nuxtjs"
}
```

---

## 13. 常見問題排查

### Q: 前台元件資料不顯示

**原因**：使用了 `onMounted + $fetch`，SSR 時不執行。

**解法**：改用 `useFetch` + `watchEffect`：
```typescript
const { data } = await useFetch('/api/xxx', { default: () => null })
watchEffect(() => { if (data.value) content.value = data.value })
```

### Q: 後台 API 回傳 403 / RLS 阻擋

**原因**：使用 Supabase anon client，受 RLS 限制。

**解法**：後台 API 一律使用 `getSupabaseAdmin()`（Service Key）。

### Q: Tailwind CSS class 在 production 消失

**原因**：動態組合的 class 字串被 purge。

**解法**：建立靜態 Map，使用完整 class 字串：
```typescript
const THEME_MAP = {
  blue: { bg: 'bg-blue-50', text: 'text-blue-500' }
}
```

### Q: i18n 陣列回傳 `[object Object]`

**原因**：對陣列 key 使用了 `t()` 而非 `tm()`。

**解法**：
```typescript
// ❌ 錯誤
t('pillars.sustainability.items')

// ✅ 正確
tm('pillars.sustainability.items') as string[]
```

### Q: 後台文章刪除失敗

**原因**：anon client 受 RLS 阻擋 DELETE。

**解法**：文章 CRUD 已改為透過 server API（`/api/admin/articles/:id`）使用 Service Key 操作。

### Q: 語言切換後 SDG 標籤沒有更新

**原因**：標籤字串 hardcode 未連結 locale。

**解法**：SDG 標籤從 locale 的 `pillars.sdg_labels` 陣列取得（使用 `tm()`）。

---

## 附錄：Supabase 主要 URL

| 項目 | URL |
|------|-----|
| 專案首頁 | `https://supabase.com/dashboard/project/cgstqhsbtofmvmqghanl` |
| API URL | `https://cgstqhsbtofmvmqghanl.supabase.co` |
| Table Editor | `https://supabase.com/dashboard/project/cgstqhsbtofmvmqghanl/editor` |
| Auth Users | `https://supabase.com/dashboard/project/cgstqhsbtofmvmqghanl/auth/users` |

---

*文件由 Claude Sonnet 4.6 自動生成 | RRA 資源再生協會*
