# 資源再生協會（RRA）官方網站 — 產品規格書

**版本：** 1.0  
**日期：** 2026-05-13  
**專案目錄：** `D:\WEBSITE\RAG\rra-website`

---

## 目錄

1. [專案概述](#1-專案概述)
2. [技術架構](#2-技術架構)
3. [環境變數](#3-環境變數)
4. [資料庫設計](#4-資料庫設計)
5. [公開網站功能](#5-公開網站功能)
6. [管理後台功能](#6-管理後台功能)
7. [API 端點規格](#7-api-端點規格)
8. [角色與權限系統](#8-角色與權限系統)
9. [多語系支援](#9-多語系支援)
10. [UI 元件庫](#10-ui-元件庫)
11. [部署與維運](#11-部署與維運)

---

## 1. 專案概述

### 1.1 背景

資源再生協會（RRA, Resource Regeneration Association）是一個以永續發展為核心的台灣非政府組織（NGO）。本網站作為協會的主要對外門面，提供組織介紹、服務說明、會員招募及聯絡窗口等功能，同時附設完整的管理後台，供內部人員維護網站內容。

### 1.2 核心目標

| 目標 | 說明 |
|------|------|
| 品牌曝光 | 傳遞協會在永續發展、CSR、ESG、循環經濟的專業形象 |
| 會員招募 | 提供企業、個人、政府機構加入協會的管道 |
| 內容管理 | 讓非技術人員透過後台自主更新網站各區塊內容 |
| 多語觸及 | 支援繁體中文、英文、日文，接觸不同語言受眾 |

### 1.3 使用者類型

| 類型 | 描述 |
|------|------|
| 公眾訪客 | 瀏覽公開網站、提交聯絡表單、申請入會 |
| 管理員（admin） | 完整後台存取，包含帳號管理與系統設定 |
| 編輯（editor） | 管理內容、文章、聯絡表單；無帳號管理權 |
| 檢視者（viewer） | 唯讀存取大部分後台功能 |

---

## 2. 技術架構

### 2.1 技術選型

| 層級 | 技術 | 版本 |
|------|------|------|
| 前端框架 | Nuxt 3 (Vue 3) | ^3.13.2 |
| UI 元件 | shadcn-nuxt + Radix Vue | 0.10.4 / 1.9.9 |
| 樣式系統 | Tailwind CSS | ^3.4.13 |
| 圖示庫 | Lucide Vue Next | ^0.441.0 |
| 動畫庫 | GSAP | ^3.12.5 |
| 資料庫/認證 | Supabase (PostgreSQL + Auth) | @nuxtjs/supabase ^1.3.5 |
| 國際化 | @nuxtjs/i18n | ^10.2.4 |
| Vue 工具集 | @vueuse/core | ^11.1.0 |
| 部署平台 | Vercel (Nitro preset) | — |
| 語言 | TypeScript | ^5.6.2 |

### 2.2 目錄結構

```
rra-website/
├── pages/
│   ├── index.vue              # 公開首頁（單頁滾動）
│   ├── test-auth.vue          # 認證測試頁
│   └── admin/                 # 管理後台頁面
│       ├── index.vue          # 儀表板
│       ├── login.vue          # 登入頁
│       ├── contacts.vue       # 聯絡表單管理
│       ├── members.vue        # 會員管理
│       ├── articles.vue       # 文章管理
│       ├── pillars.vue        # 核心業務編輯
│       ├── sdg.vue            # SDG 設定
│       ├── impact.vue         # 影響力指標編輯
│       ├── action.vue         # 行動方案編輯
│       ├── about.vue          # 關於我們編輯
│       ├── accounts.vue       # 帳號管理
│       └── settings.vue       # 系統設定
├── components/
│   ├── public/                # 公開網站區塊元件
│   │   ├── HeroSection.vue
│   │   ├── Navbar.vue
│   │   ├── AboutSection.vue
│   │   ├── PillarsSection.vue
│   │   ├── CarbonCalculator.vue
│   │   ├── NewsSection.vue
│   │   ├── ImpactSection.vue
│   │   ├── ActionSection.vue
│   │   ├── ContactSection.vue
│   │   └── FooterSection.vue
│   └── ui/                    # shadcn-nuxt 自動產生的 UI 元件
├── server/
│   ├── api/                   # API 路由（詳見第 7 節）
│   └── utils/supabase.ts      # Supabase 管理員客戶端
├── composables/
│   ├── useAdminPermission.ts  # RBAC 權限系統
│   ├── useTheme.ts            # 深色/淺色主題
│   ├── useScrollReveal.ts     # 捲動動畫
│   └── useCounter.ts          # 數字計數動畫
├── middleware/
│   └── admin.ts               # /admin/* 路由保護
├── layouts/
│   ├── default.vue            # 預設版型
│   └── admin.vue              # 後台版型（側邊欄 + 頂部列）
├── locales/
│   ├── zh-TW.json             # 繁體中文（預設）
│   ├── en.json                # 英文
│   └── ja.json                # 日文
├── plugins/
│   └── theme.client.ts        # 主題初始化（客戶端）
├── assets/css/main.css        # 全域樣式
├── supabase/schema.sql        # 資料庫結構定義
└── nuxt.config.ts             # Nuxt 主設定檔
```

### 2.3 關鍵設計決策

- **單頁應用（SPA-style）公開網站**：所有區塊在 `pages/index.vue` 中以獨立元件組合，支援錨點捲動導覽。
- **Nitro + Vercel preset**：以 Serverless 函式提供 API，靜態資源由 CDN 服務。
- **Supabase Auth**：以使用者 `user_metadata.role` 儲存角色；service key 僅在伺服器端使用，不暴露至前端。
- **Row-Level Security（RLS）**：所有資料表均啟用 RLS，公眾只能 INSERT，認證使用者才能 SELECT/UPDATE/DELETE。

---

## 3. 環境變數

| 變數名稱 | 用途 | 範圍 |
|----------|------|------|
| `SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_URL` | Supabase 專案 URL | 公開 |
| `SUPABASE_KEY` / `NUXT_PUBLIC_SUPABASE_KEY` | Supabase anon 金鑰 | 公開 |
| `NUXT_SUPABASE_SERVICE_KEY` | Supabase service role 金鑰 | **僅伺服器端** |
| `SITE_URL` | 網站標準 URL | 公開 |

> `nuxt.config.ts` 中已包含 Supabase URL 與 anon key 的硬編碼回退值（實際專案憑證）。生產環境請透過 Vercel 環境變數覆蓋。

---

## 4. 資料庫設計

### 4.1 資料表：`contacts`（聯絡表單）

| 欄位 | 類型 | 說明 |
|------|------|------|
| `id` | UUID PK | 自動產生 |
| `name` | VARCHAR(100) | 聯絡人姓名 |
| `email` | VARCHAR(255) | 電子郵件 |
| `org_type` | VARCHAR(50) | `enterprise` / `individual` / `npo` / `government` / `academic` |
| `topic` | VARCHAR(100) | 詢問主題 |
| `message` | TEXT | 訊息內容 |
| `status` | VARCHAR(20) | `pending`（預設）/ `replied` / `archived` |
| `created_at` | TIMESTAMPTZ | 建立時間 |
| `updated_at` | TIMESTAMPTZ | 更新時間（自動觸發） |

**RLS 政策：** 公眾可 INSERT；已認證使用者可 SELECT / UPDATE / DELETE。  
**索引：** `status`、`created_at DESC`、`email`

---

### 4.2 資料表：`members`（會員）

| 欄位 | 類型 | 說明 |
|------|------|------|
| `id` | UUID PK | 自動產生 |
| `name` | VARCHAR(100) | 會員姓名 |
| `email` | VARCHAR(255) UNIQUE | 電子郵件 |
| `phone` | VARCHAR(20) | 電話 |
| `member_type` | VARCHAR(20) | `個人會員`（預設）/ `企業會員` / `政府機構` |
| `status` | VARCHAR(20) | `active`（預設）/ `inactive` / `pending` |
| `created_at` | TIMESTAMPTZ | 建立時間 |
| `updated_at` | TIMESTAMPTZ | 更新時間（自動觸發） |

**RLS 政策：** 公眾可 INSERT；已認證使用者可 SELECT / UPDATE / DELETE。

---

### 4.3 資料表：`articles`（文章）

| 欄位 | 類型 | 說明 |
|------|------|------|
| `id` | UUID PK | 自動產生 |
| `title` | VARCHAR(300) | 文章標題 |
| `excerpt` | TEXT | 摘要 |
| `content` | TEXT | 完整內文 |
| `published` | BOOLEAN | 是否公開發布（預設 FALSE） |
| `cover_url` | TEXT | 封面圖片 URL |
| `tags` | TEXT[] | 標籤陣列 |
| `author_id` | UUID FK → auth.users | 作者（刪除時設為 NULL） |
| `created_at` | TIMESTAMPTZ | 建立時間 |
| `updated_at` | TIMESTAMPTZ | 更新時間（自動觸發） |

**RLS 政策：** 公眾只能 SELECT 已發布文章（`published = true`）；認證使用者可 ALL。

---

### 4.4 資料表：`login_logs`（登入稽核）

| 欄位 | 類型 | 說明 |
|------|------|------|
| `id` | UUID PK | 自動產生 |
| `user_id` | UUID FK → auth.users | 使用者（刪除時設為 NULL） |
| `email` | VARCHAR(255) | 登入信箱 |
| `ip_address` | VARCHAR(100) | 來源 IP（預設 `unknown`） |
| `login_at` | TIMESTAMPTZ | 登入時間 |
| `logout_at` | TIMESTAMPTZ | 登出時間 |
| `duration_seconds` | INT | 工作階段時長（秒） |

**RLS 政策：** 認證使用者可 SELECT / INSERT / UPDATE / DELETE。

---

## 5. 公開網站功能

公開網站為單頁滾動設計，由以下區塊元件組成：

### 5.1 導覽列（`Navbar.vue`）

- 固定頂部，含協會 Logo、錨點連結（關於、業務、影響力、行動、聯絡）
- 語言切換器（zh-TW / en / ja）
- 滾動後套用背景色與陰影

### 5.2 英雄區（`HeroSection.vue`）

- 全版背景標語與組織介紹
- 主要 CTA 按鈕（探索服務、了解更多）
- 四項統計數字動態計數（合作企業、減碳量、專案數、活動次數）

### 5.3 關於我們（`AboutSection.vue`）

- 組織歷史時間軸
- 使命、願景說明
- 認證資格與獎項展示
- SDG 聯合國永續發展目標對應圖示

### 5.4 核心業務（`PillarsSection.vue`）

四大服務主軸，每項含圖示、標題、說明文字：

| 業務名稱 | 說明 |
|---------|------|
| 永續發展顧問 | Sustainability consulting |
| CSR 企業社會責任 | Corporate social responsibility |
| ESG 治理評鑑 | Environmental, social & governance |
| 循環經濟推廣 | Circular economy advocacy |

### 5.5 碳足跡計算器（`CarbonCalculator.vue`）

互動式工具，使用者輸入：
- 員工人數
- 所屬產業類型

產出：
- 年度碳排放量（公噸 CO₂e）
- 等效種樹數
- 碳費估算
- 減碳費用參考
- 碳交易說明

### 5.6 最新消息（`NewsSection.vue`）

- 從資料庫動態載入最多 9 篇已發布文章
- 卡片式版型（標題、摘要、封面圖、標籤、日期）

### 5.7 影響力指標（`ImpactSection.vue`）

- 四項核心指標（海洋廢棄物回收、植樹數、資源回收率、減碳量）動態計數
- 重點專案展示（3 項）
- 合作夥伴 logo 展示區

### 5.8 加入行動（`ActionSection.vue`）

三種會員方案說明：

| 方案 | 對象 |
|------|------|
| 企業會員 | 法人企業、上市公司 |
| 個人會員 | 個人、自然人 |
| 政府機構 | 公部門、學術機構 |

- 各方案權益列表
- 「立即加入」按鈕觸發報名 Modal

### 5.9 聯絡我們（`ContactSection.vue`）

- 辦公室地址、電話、電子郵件、服務時間
- 聯絡表單（姓名、信箱、機構類型、詢問主題、訊息內容）
- 送出後呼叫 `POST /api/contact`

### 5.10 頁尾（`FooterSection.vue`）

- 快速連結、資源連結
- 電子報訂閱表單
- 版權聲明、隱私政策、使用條款連結
- 管理後台入口連結

---

## 6. 管理後台功能

所有後台頁面需通過 Supabase Auth 登入，並由 `middleware/admin.ts` 保護，版型使用 `layouts/admin.vue`（含左側導覽列、頂部工具列）。

### 6.1 登入頁（`/admin/login`）

- 電子郵件 + 密碼登入
- 登入成功後記錄至 `login_logs`
- 未認證時自動重定向至此頁

### 6.2 儀表板（`/admin`）

| 功能 | 說明 |
|------|------|
| 統計卡片 | 總會員數、待處理聯絡、本月新會員、文章數 |
| 快速動作 | 建立文章、查看聯絡 |
| 近期活動 | 最新聯絡、最新會員 |

### 6.3 聯絡管理（`/admin/contacts`）

| 功能 | 角色限制 |
|------|---------|
| 檢視聯絡列表 | 全部 |
| 篩選（狀態/主題） | 全部 |
| 更新狀態（pending / replied / archived） | Admin, Editor |
| 刪除聯絡記錄 | Admin, Editor |

### 6.4 會員管理（`/admin/members`）

| 功能 | 角色限制 |
|------|---------|
| 檢視會員列表 | 全部 |
| 篩選（類型/狀態） | 全部 |
| 更新會員狀態 | Admin |

### 6.5 文章管理（`/admin/articles`）

| 功能 | 角色限制 |
|------|---------|
| 列出所有文章 | 全部 |
| 新增文章（標題、摘要、內文、封面、標籤） | Admin, Editor |
| 編輯文章 | Admin, Editor |
| 發布 / 取消發布 | Admin, Editor |
| 刪除文章 | Admin, Editor |

### 6.6 核心業務編輯（`/admin/pillars`）

編輯四大業務主軸的多語系內容（繁中/英/日）：
- 標題、說明文字
- SDG 標籤設定

### 6.7 影響力指標編輯（`/admin/impact`）

- 編輯四項核心指標數值與標籤
- 管理重點專案（標題、說明、圖片）

### 6.8 行動方案編輯（`/admin/action`）

- 編輯三種會員方案的標題、說明、權益列表
- 管理 Modal 表單欄位設定

### 6.9 關於我們編輯（`/admin/about`）

- 編輯組織歷史時間軸
- 更新認證資格與獎項資訊

### 6.10 SDG 設定（`/admin/sdg`）

- 配置協會對應的 UN SDGs（1–17 號）
- 設定各 SDG 說明文字

### 6.11 帳號管理（`/admin/accounts`）（僅 Admin）

| 功能 | 說明 |
|------|------|
| 列出所有管理員帳號 | — |
| 新增帳號 | 設定信箱、密碼、角色 |
| 修改帳號角色 | admin / editor / viewer |
| 停用 / 刪除帳號 | — |
| 查看登入紀錄 | 來自 `login_logs` |

### 6.12 系統設定（`/admin/settings`）

- 角色權限矩陣設定（從 Supabase 讀取，可即時更新）
- 其他系統參數

---

## 7. API 端點規格

### 7.1 公開 API

| 方法 | 路徑 | 功能 | 認證 |
|------|------|------|------|
| POST | `/api/contact` | 提交聯絡表單 → 寫入 `contacts` | 不需要 |
| POST | `/api/join` | 提交入會申請 → 寫入 `members` | 不需要 |
| GET | `/api/articles` | 取得已發布文章（最多 9 筆） | 不需要 |
| GET | `/api/pillars-content` | 取得核心業務內容 | 不需要 |
| GET | `/api/impact-content` | 取得影響力指標內容 | 不需要 |
| GET | `/api/action-content` | 取得行動方案內容 | 不需要 |
| GET | `/api/about-content` | 取得關於我們內容 | 不需要 |
| GET | `/api/sdg-settings` | 取得 SDG 設定 | 不需要 |

### 7.2 管理員 API（需 Supabase Session）

#### 統計
| 方法 | 路徑 | 功能 |
|------|------|------|
| GET | `/api/admin/stats` | 儀表板統計數字 |

#### 內容管理
| 方法 | 路徑 | 功能 |
|------|------|------|
| PUT | `/api/admin/pillars-content` | 更新核心業務內容 |
| PUT | `/api/admin/impact-content` | 更新影響力指標內容 |
| PUT | `/api/admin/action-content` | 更新行動方案內容 |
| PUT | `/api/admin/about-content` | 更新關於我們內容 |
| PUT | `/api/admin/sdg-settings` | 更新 SDG 設定 |

#### 文章 CRUD
| 方法 | 路徑 | 功能 |
|------|------|------|
| GET | `/api/admin/articles-list` | 列出所有文章 |
| POST | `/api/admin/articles` | 新增文章 |
| PUT | `/api/admin/articles/[id]` | 更新文章 |
| DELETE | `/api/admin/articles/[id]` | 刪除文章 |
| POST | `/api/admin/seed-articles` | 植入範例文章 |

#### 資料查詢
| 方法 | 路徑 | 功能 |
|------|------|------|
| GET | `/api/admin/contacts` | 取得所有聯絡記錄 |
| GET | `/api/admin/members` | 取得所有會員記錄 |
| GET | `/api/admin/users-list` | 取得所有管理員帳號 |

#### 帳號 CRUD
| 方法 | 路徑 | 功能 |
|------|------|------|
| POST | `/api/admin/users` | 建立管理員帳號 |
| PUT | `/api/admin/users/[id]` | 更新帳號資訊 |
| DELETE | `/api/admin/users/[id]` | 刪除帳號 |

#### 登入稽核
| 方法 | 路徑 | 功能 |
|------|------|------|
| POST | `/api/admin/login-log` | 記錄登入事件 |
| GET | `/api/admin/login-logs` | 取得登入歷程 |
| PATCH | `/api/admin/login-log/[id]` | 更新登出時間 |

#### 權限設定
| 方法 | 路徑 | 功能 |
|------|------|------|
| GET | `/api/admin/role-permissions` | 取得角色權限設定 |
| PUT | `/api/admin/role-permissions` | 更新角色權限設定 |

---

## 8. 角色與權限系統

### 8.1 角色定義

角色儲存於 Supabase `auth.users.user_metadata.role`，由 `composables/useAdminPermission.ts` 管理。

| 角色 | 說明 |
|------|------|
| `admin` | 系統管理員，完整存取所有功能 |
| `editor` | 內容編輯，可管理文章與聯絡資料，無法管理帳號 |
| `viewer` | 唯讀，只能查看資料 |

### 8.2 預設權限矩陣

| 功能模組 | admin | editor | viewer |
|---------|-------|--------|--------|
| contacts（聯絡）| 讀寫 | 讀寫 | 唯讀 |
| members（會員）| 讀寫 | 唯讀 | 唯讀 |
| articles（文章）| 讀寫 | 讀寫 | 唯讀 |
| pillars（業務）| 讀寫 | 讀寫 | 唯讀 |
| sdg | 讀寫 | 讀寫 | 唯讀 |
| impact（影響力）| 讀寫 | 讀寫 | 唯讀 |
| action（行動）| 讀寫 | 讀寫 | 唯讀 |
| about（關於）| 讀寫 | 讀寫 | 唯讀 |
| accounts（帳號）| 讀寫 | **無存取** | **無存取** |
| settings（設定）| 讀寫 | 唯讀 | 唯讀 |

> 權限矩陣可由管理員在 `/admin/settings` 動態調整，設定儲存於 Supabase。

### 8.3 前端權限使用方式

```typescript
// 在元件中使用
const { can } = useAdminPermission()

// 條件式渲染
if (can('articles', 'write')) {
  // 顯示編輯按鈕
}
```

---

## 9. 多語系支援

### 9.1 設定

| 項目 | 設定值 |
|------|--------|
| 模組 | `@nuxtjs/i18n` v10.2.4 |
| URL 策略 | `no_prefix`（URL 不含語言代碼） |
| 預設語言 | `zh-TW` |
| 語言偵測 | 瀏覽器語言（cookie 持久化） |
| Cookie 名稱 | `rra_locale` |
| 回退語言 | `zh-TW` |

### 9.2 支援語言

| 代碼 | 語言 | 檔案 |
|------|------|------|
| `zh-TW` | 繁體中文（預設）| `locales/zh-TW.json` |
| `en` | English | `locales/en.json` |
| `ja` | 日本語 | `locales/ja.json` |

### 9.3 翻譯鍵值結構

| 頂層鍵 | 涵蓋內容 |
|--------|---------|
| `nav` | 導覽列連結 |
| `hero` | 英雄區文字、統計標籤 |
| `about` | 關於我們文字、時間軸 |
| `pillars` | 四大業務說明 |
| `carbon` | 碳計算器文字與產業選項 |
| `impact` | 影響力指標標籤與專案 |
| `action` | 會員方案說明與 Modal |
| `contact` | 聯絡表單欄位、辦公室資訊 |
| `footer` | 頁尾連結、電子報 |

> **規範：** 所有使用者可見的新文字必須同步新增至三個語系檔案。

---

## 10. UI 元件庫

### 10.1 shadcn-nuxt 元件

自動產生於 `components/ui/`，包含（依使用情形）：

- `Button`、`Input`、`Textarea`、`Select`
- `Card`、`Badge`、`Avatar`
- `Dialog`（Modal）、`Sheet`（側邊抽屜）
- `Table`、`Tabs`
- `Dropdown Menu`、`Tooltip`
- `Toast`（通知）

### 10.2 字型

透過 Google Fonts 載入：

| 字型 | 用途 |
|------|------|
| Noto Sans TC | 繁體中文正文 |
| Outfit | 英文標題、數字 |

### 10.3 主題

- 公開網站：淺色主題
- 管理後台：深色主題（`admin.vue` 版型套用 `dark` class）
- 由 `composables/useTheme.ts` 與 `plugins/theme.client.ts` 管理

---

## 11. 部署與維運

### 11.1 部署設定

```typescript
// nuxt.config.ts
nitro: {
  preset: 'vercel'
}
```

- 部署平台：**Vercel**
- API 路由以 Serverless Functions 執行
- 靜態資源由 Vercel Edge Network 提供

### 11.2 建置指令

| 指令 | 用途 |
|------|------|
| `npm run dev` | 本地開發伺服器（http://localhost:3000） |
| `npm run build` | 生產建置（Nitro + Vercel preset） |
| `npm run preview` | 本地預覽生產建置 |
| `npm run generate` | 靜態網站生成 |

### 11.3 Vercel 環境變數設定

在 Vercel 專案設定中需設定以下環境變數（Production / Preview / Development）：

```
NUXT_SUPABASE_SERVICE_KEY=<service-role-secret>
SITE_URL=https://your-domain.com
```

> anon key 與 Supabase URL 已有回退值，建議仍透過環境變數覆蓋以利日後更換。

### 11.4 資料庫初始化

```bash
# 在 Supabase Dashboard SQL Editor 執行：
supabase/schema.sql
```

包含：
- UUID 擴充套件啟用
- 資料表建立
- 索引建立
- RLS 政策設定
- `updated_at` 自動觸發器

### 11.5 技術規格摘要

| 項目 | 數量 |
|------|------|
| 公開頁面 | 1（單頁多區塊） |
| 後台頁面 | 11 |
| API 端點 | 31（8 公開 + 23 管理員） |
| 資料庫資料表 | 4 |
| 支援語言 | 3 |
| 管理員角色 | 3 |
| 可管理功能模組 | 9 |

---

*本規格書由 Claude Code 自動產生，版本對應 git commit `473f58b`。*
