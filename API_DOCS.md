# RRA 資源再生協會網站 — API 文件

> 版本：1.0 | 最後更新：2026-03-30 | 框架：Nuxt 3 / Nitro | 資料庫：Supabase (PostgreSQL)

---

## 目錄

1. [總覽](#1-總覽)
2. [認證機制](#2-認證機制)
3. [錯誤格式](#3-錯誤格式)
4. [公開 API（無需認證）](#4-公開-api無需認證)
   - [POST /api/contact](#post-apicontact)
   - [POST /api/join](#post-apijoin)
   - [GET /api/articles](#get-apiarticles)
   - [GET /api/about-content](#get-apiabout-content)
   - [GET /api/pillars-content](#get-apipillars-content)
   - [GET /api/sdg-settings](#get-apisdg-settings)
   - [GET /api/impact-content](#get-apiimpact-content)
   - [GET /api/action-content](#get-apiaction-content)
   - [GET /api/debug](#get-apidebug)
5. [後台 API（需 Bearer Token）](#5-後台-api需-bearer-token)
   - [GET /api/admin/stats](#get-apiadminstats)
   - [GET /api/admin/contacts](#get-apiadmincontacts)
   - [GET /api/admin/members](#get-apiadminmembers)
   - [GET /api/admin/articles-list](#get-apiadminarticles-list)
   - [POST /api/admin/articles](#post-apiadminarticles)
   - [PUT /api/admin/articles/:id](#put-apiadminarticlesid)
   - [DELETE /api/admin/articles/:id](#delete-apiadminarticlesid)
   - [POST /api/admin/seed-articles](#post-apiadminseed-articles)
   - [GET /api/admin/users-list](#get-apiadminusers-list)
   - [POST /api/admin/users](#post-apiadminusers)
   - [PUT /api/admin/users/:id](#put-apiadminusersid)
   - [DELETE /api/admin/users/:id](#delete-apiadminusersid)
   - [GET /api/admin/role-permissions](#get-apiadminrole-permissions)
   - [PUT /api/admin/role-permissions](#put-apiadminrole-permissions)
   - [PUT /api/admin/sdg-settings](#put-apiadminsdg-settings)
   - [PUT /api/admin/pillars-content](#put-apiadminpillars-content)
   - [PUT /api/admin/impact-content](#put-apiadminimpact-content)
   - [PUT /api/admin/action-content](#put-apiadminaction-content)
   - [PUT /api/admin/about-content](#put-apiadminabout-content)
6. [資料模型](#6-資料模型)
7. [Supabase 工具函式](#7-supabase-工具函式)

---

## 1. 總覽

### Base URL

| 環境 | URL |
|------|-----|
| Production | `https://rra-website.vercel.app` |
| 本地開發 | `http://localhost:3000` |

### 端點分類

| 類型 | 前綴 | 認證 | 說明 |
|------|------|------|------|
| 公開 API | `/api/` | 不需要 | 前台頁面使用，訪客可存取 |
| 後台 API | `/api/admin/` | 需要 Bearer Token | 後台 CMS 使用，需登入 |

### 共用規範

- 所有請求與回應皆使用 **JSON** 格式（`Content-Type: application/json`）
- 所有時間欄位格式為 **ISO 8601**（如 `2026-03-30T12:00:00.000Z`）
- 字串欄位均已 `.trim()` 去除前後空白
- Email 欄位均已轉為小寫

---

## 2. 認證機制

後台 API（`/api/admin/stats`、`/api/admin/contacts`、`/api/admin/members`）使用 **Supabase JWT Bearer Token** 驗證。

### 取得 Token

透過 Nuxt 前端的 `useSupabaseClient()` 登入後，自動取得 Session Token：

```typescript
const supabase = useSupabaseClient()
const { data } = await supabase.auth.getSession()
const token = data.session?.access_token
```

### 帶入 Header

```http
Authorization: Bearer <access_token>
```

### 驗證流程

1. 伺服器讀取 `Authorization` header
2. 以 Service Key 呼叫 `supabase.auth.getUser(token)` 驗證 Token
3. 驗證失敗（無 header / Token 過期 / 無效）回傳 `401 Unauthorized`

> **注意：** 其他後台 API（`/api/admin/articles/*`、`/api/admin/users/*`、CMS 設定類）目前直接使用 Service Key，**不另行驗證 Token**，由前端的路由中介層（middleware/admin.ts）確保僅登入者能呼叫。

---

## 3. 錯誤格式

所有錯誤回應皆使用 Nitro `createError()` 格式：

```json
{
  "statusCode": 400,
  "statusMessage": "Bad Request",
  "message": "請填寫必填欄位"
}
```

### 常見狀態碼

| 狀態碼 | 情境 |
|--------|------|
| `400` | 請求格式錯誤、缺少必填欄位、資料驗證失敗 |
| `401` | 未帶入 Token 或 Token 無效 / 過期 |
| `409` | 資源衝突（如 Email 已存在） |
| `500` | 伺服器錯誤或 Supabase 操作失敗 |

---

## 4. 公開 API（無需認證）

---

### POST /api/contact

提交聯絡表單。資料儲存至 `contacts` 資料表，初始狀態為 `pending`。

#### Request Body

```json
{
  "name":    "王大明",
  "email":   "wang@example.com",
  "orgType": "enterprise",
  "topic":   "ESG 輔導",
  "message": "您好，想了解 ESG 報告書編製服務..."
}
```

| 欄位 | 型別 | 必填 | 說明 |
|------|------|------|------|
| `name` | string | ✅ | 聯絡人姓名 |
| `email` | string | ✅ | 電子郵件（格式驗證） |
| `orgType` | string | — | 機構類型：`enterprise` / `government` / `npo` / `individual` / `academic` |
| `topic` | string | — | 主題標籤，自由文字 |
| `message` | string | ✅ | 訊息內容 |

#### Response `200`

```json
{
  "success": true,
  "message": "訊息已成功送出"
}
```

#### 錯誤

| 狀態碼 | message | 原因 |
|--------|---------|------|
| `400` | `請填寫必填欄位` | `name` / `email` / `message` 缺少 |
| `400` | `電子郵件格式不正確` | Email 格式驗證失敗 |
| `500` | `提交失敗，請稍後再試` | Supabase insert 失敗 |

---

### POST /api/join

申請加入會員。新增記錄至 `members` 資料表，初始狀態為 `active`。

#### Request Body

```json
{
  "name":       "李小花",
  "email":      "lee@example.com",
  "phone":      "0912-345-678",
  "memberType": "個人會員"
}
```

| 欄位 | 型別 | 必填 | 說明 |
|------|------|------|------|
| `name` | string | ✅ | 姓名 |
| `email` | string | ✅ | 電子郵件（唯一鍵） |
| `phone` | string | — | 電話號碼 |
| `memberType` | string | — | `企業會員` / `個人會員` / `政府機構`，預設 `個人會員` |

#### Response `200`

```json
{
  "success": true,
  "message": "申請已成功送出，我們將盡快與您聯繫"
}
```

#### 錯誤

| 狀態碼 | message | 原因 |
|--------|---------|------|
| `400` | `請填寫必填欄位` | `name` / `email` 缺少 |
| `400` | `電子郵件格式不正確` | Email 格式驗證失敗 |
| `409` | `此電子郵件已是會員` | Email 已存在於 `members` 資料表 |
| `500` | `申請失敗，請稍後再試` | Supabase insert 失敗 |

---

### GET /api/articles

取得前台最新發布文章，最多回傳 9 筆，依建立時間降序排列。僅回傳 `published = true` 的文章。

#### Response `200`

```json
[
  {
    "id":         "uuid",
    "title":      "2025年企業ESG報告趨勢",
    "excerpt":    "隨著ISSB全面實施...",
    "content":    "完整內文...",
    "cover_url":  "https://images.unsplash.com/...",
    "tags":       ["ESG", "永續報告", "ISSB"],
    "created_at": "2026-03-01T08:00:00.000Z"
  }
]
```

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | string (UUID) | 文章唯一識別碼 |
| `title` | string | 標題 |
| `excerpt` | string | 摘要 |
| `content` | string | 完整內文 |
| `cover_url` | string | 封面圖片 URL |
| `tags` | string[] | 標籤陣列 |
| `created_at` | string (ISO 8601) | 建立時間 |

> 若無文章，回傳空陣列 `[]`。

---

### GET /api/about-content

取得「關於協會」區塊的多語系內容，資料來自 `site_settings` 資料表（`key = 'about_content'`）。

#### Response `200`

```json
{
  "zh-TW": {
    "badge":            "關於協會",
    "title1":           "連結產業與環境的",
    "title2":           "永續橋樑",
    "desc1":            "協會簡介段落一...",
    "desc2":            "協會簡介段落二...",
    "certifications":   ["ISO 14001認證", "聯合國夥伴關係", "GRI 準則"],
    "timeline": [
      { "year": "2015", "desc": "協會成立，設立三大推動小組" }
    ],
    "image_url":        "https://...",
    "established_year": "2015",
    "award_title":      "年度最佳",
    "award_sub":        "永續組織獎",
    "sdg_title":        "SDGs 對齊",
    "sdg_numbers":      [7, 11, 12, 13, 17]
  },
  "en":   { "...": "..." },
  "ja":   { "...": "..." }
}
```

> 若資料表中尚無設定，回傳 `null`，前端將使用 i18n 預設值。

---

### GET /api/pillars-content

取得「四大核心領域」區塊的多語系內容，資料來自 `site_settings`（`key = 'pillars_content'`）。

#### Response `200`

```json
{
  "zh-TW": {
    "badge":       "四大核心領域",
    "title":       "永續發展的核心推力",
    "description": "說明文字...",
    "cards": [
      {
        "color":       "green",
        "icon":        "Sprout",
        "title":       "循環經濟",
        "description": "領域說明...",
        "items":       ["廢棄物減量", "資源再利用", "生命週期評估"]
      }
    ]
  },
  "en": { "...": "..." },
  "ja": { "...": "..." }
}
```

> 若無設定，回傳 `null`。

---

### GET /api/sdg-settings

取得 SDG 方塊設定，資料來自 `site_settings`（`key = 'sdg_blocks'`）。

#### Response `200`

```json
[
  { "no": 7,  "color": "#FCC30B" },
  { "no": 9,  "color": "#F36D25" },
  { "no": 11, "color": "#F99D26" },
  { "no": 12, "color": "#CF8D2A" },
  { "no": 13, "color": "#3F7E44" },
  { "no": 14, "color": "#0A97D9" },
  { "no": 15, "color": "#56C02B" },
  { "no": 17, "color": "#19486A" }
]
```

| 欄位 | 型別 | 說明 |
|------|------|------|
| `no` | number | SDG 編號（1–17） |
| `color` | string | Hex 色碼 |

> 若無設定，回傳上方預設值（8 個 SDG 方塊）。

---

### GET /api/impact-content

取得「實際成效」區塊的多語系內容，資料來自 `site_settings`（`key = 'impact_content'`）。

#### Response `200`

```json
{
  "zh-TW": {
    "badge":       "實際成效",
    "title":       "用數字說明影響力",
    "description": "說明文字...",
    "stats": [
      { "value": "500+", "label": "企業夥伴", "icon": "Building2", "color": "blue" }
    ],
    "projects": [
      {
        "image_url":   "https://...",
        "category":    "循環經濟",
        "title":       "專案名稱",
        "description": "專案說明"
      }
    ],
    "partners_title": "合作夥伴",
    "partners_desc":  "說明文字",
    "partners":       ["台積電", "鴻海", "中鋼"]
  },
  "en": { "...": "..." },
  "ja": { "...": "..." }
}
```

> 若無設定，回傳 `null`。

---

### GET /api/action-content

取得「行動方案」區塊的多語系內容，資料來自 `site_settings`（`key = 'action_content'`）。

#### Response `200`

```json
{
  "zh-TW": {
    "badge":       "行動方案",
    "title":       "選擇適合的方案",
    "description": "說明文字...",
    "plans": [
      {
        "featured":     false,
        "icon":         "Sprout",
        "color":        "green",
        "title":        "基礎方案",
        "subtitle":     "適合中小企業",
        "price":        "NT$12,000",
        "priceUnit":    "/ 年",
        "cta":          "立即申請",
        "popularLabel": "",
        "features":     ["碳足跡初步評估", "ESG 入門培訓"]
      }
    ]
  },
  "en": { "...": "..." },
  "ja": { "...": "..." }
}
```

> 若無設定，回傳 `null`。

---

### GET /api/debug

檢查伺服器環境變數設定狀態。**僅限開發環境使用，正式環境應移除或保護此端點。**

#### Response `200`

```json
{
  "SUPABASE_URL":              "SET",
  "SUPABASE_KEY":              "MISSING",
  "NUXT_PUBLIC_SUPABASE_URL":  "SET",
  "NUXT_PUBLIC_SUPABASE_KEY":  "SET",
  "SUPABASE_SERVICE_KEY":      "MISSING",
  "NUXT_SUPABASE_SERVICE_KEY": "SET",
  "runtimeConfig_supabaseUrl": "SET",
  "runtimeConfig_supabaseKey": "SET",
  "runtimeConfig_serviceKey":  "SET"
}
```

每個欄位值為 `"SET"`（已設定）或 `"MISSING"`（未設定），不會洩漏實際機密值。

---

## 5. 後台 API（需 Bearer Token）

> 標示 🔒 的端點需要在 Header 帶入 `Authorization: Bearer <token>`。
> 未標示 🔒 的端點靠路由中介層（`middleware/admin.ts`）保護，僅登入者從前端呼叫。

---

### GET /api/admin/stats 🔒

取得儀表板統計數字。

#### Headers

```http
Authorization: Bearer <access_token>
```

#### Response `200`

```json
{
  "totalMembers":   125,
  "totalContacts":  87,
  "pendingContacts": 12,
  "monthlyMembers":  8
}
```

| 欄位 | 型別 | 說明 |
|------|------|------|
| `totalMembers` | number | 會員總數 |
| `totalContacts` | number | 聯絡表單總數 |
| `pendingContacts` | number | 待處理表單數 |
| `monthlyMembers` | number | 本月新增會員數（以當月 1 日 00:00 起算） |

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `401` | 未帶 Token 或 Token 無效 |

---

### GET /api/admin/contacts 🔒

取得聯絡表單列表，支援分頁與狀態篩選。

#### Headers

```http
Authorization: Bearer <access_token>
```

#### Query Parameters

| 參數 | 型別 | 預設 | 說明 |
|------|------|------|------|
| `page` | number | `1` | 頁碼（從 1 開始） |
| `limit` | number | `20` | 每頁筆數 |
| `status` | string | — | 篩選狀態：`pending` / `replied`（省略時回傳全部） |

#### 範例

```
GET /api/admin/contacts?page=1&limit=10&status=pending
```

#### Response `200`

```json
{
  "data": [
    {
      "id":         "uuid",
      "name":       "王大明",
      "email":      "wang@example.com",
      "org_type":   "enterprise",
      "topic":      "ESG 輔導",
      "message":    "您好，想了解...",
      "status":     "pending",
      "created_at": "2026-03-29T10:00:00.000Z"
    }
  ],
  "total":      87,
  "page":       1,
  "limit":      10,
  "totalPages": 9
}
```

| 欄位 | 型別 | 說明 |
|------|------|------|
| `data` | object[] | 當頁資料 |
| `total` | number | 符合條件的總筆數 |
| `page` | number | 當前頁碼 |
| `limit` | number | 每頁筆數 |
| `totalPages` | number | 總頁數 |

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `401` | 未帶 Token 或 Token 無效 |
| `500` | Supabase 查詢失敗 |

---

### GET /api/admin/members 🔒

取得會員列表，支援分頁與類型篩選。

#### Headers

```http
Authorization: Bearer <access_token>
```

#### Query Parameters

| 參數 | 型別 | 預設 | 說明 |
|------|------|------|------|
| `page` | number | `1` | 頁碼 |
| `limit` | number | `20` | 每頁筆數 |
| `member_type` | string | — | 篩選：`企業會員` / `個人會員` / `政府機構` |

#### 範例

```
GET /api/admin/members?page=2&limit=12&member_type=企業會員
```

#### Response `200`

```json
{
  "data": [
    {
      "id":          "uuid",
      "name":        "台灣綠能股份有限公司",
      "email":       "contact@greenenergy.tw",
      "phone":       "02-2345-6789",
      "member_type": "企業會員",
      "status":      "active",
      "created_at":  "2026-01-15T09:00:00.000Z"
    }
  ],
  "total":      125,
  "page":       2,
  "limit":      12,
  "totalPages": 11
}
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `401` | 未帶 Token 或 Token 無效 |
| `500` | Supabase 查詢失敗 |

---

### GET /api/admin/articles-list

取得所有文章（含草稿），依建立時間降序排列，無分頁。

#### Response `200`

```json
[
  {
    "id":         "uuid",
    "title":      "2025年企業ESG報告趨勢",
    "excerpt":    "摘要...",
    "content":    "內文...",
    "cover_url":  "https://...",
    "tags":       ["ESG"],
    "published":  true,
    "created_at": "2026-03-01T08:00:00.000Z",
    "updated_at": "2026-03-15T12:00:00.000Z"
  }
]
```

> 與公開的 `GET /api/articles` 不同，此端點回傳包含草稿（`published = false`）的所有文章。

---

### POST /api/admin/articles

新增文章。

#### Request Body

```json
{
  "title":     "文章標題",
  "excerpt":   "文章摘要",
  "content":   "完整內文...",
  "cover_url": "https://images.unsplash.com/...",
  "tags":      ["ESG", "永續"],
  "published": false
}
```

| 欄位 | 型別 | 必填 | 說明 |
|------|------|------|------|
| `title` | string | ✅ | 文章標題 |
| `excerpt` | string | — | 摘要 |
| `content` | string | ✅ | 本文內容 |
| `cover_url` | string | — | 封面圖片 URL |
| `tags` | string[] | — | 標籤陣列 |
| `published` | boolean | — | `true` = 立即發布，`false` = 草稿，預設 `false` |

#### Response `200`

回傳新增成功後的完整文章物件（含 `id`、`created_at`）。

```json
{
  "id":         "uuid",
  "title":      "文章標題",
  "excerpt":    "文章摘要",
  "content":    "完整內文...",
  "cover_url":  "https://...",
  "tags":       ["ESG", "永續"],
  "published":  false,
  "created_at": "2026-03-30T10:00:00.000Z"
}
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `500` | Supabase insert 失敗 |

---

### PUT /api/admin/articles/:id

更新指定文章。

#### Path Parameter

| 參數 | 說明 |
|------|------|
| `id` | 文章 UUID |

#### Request Body

同 `POST /api/admin/articles`，僅傳入需要更新的欄位即可。

```json
{
  "published": true
}
```

#### Response `200`

回傳更新後的完整文章物件。

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `400` | `id` 缺少 |
| `500` | Supabase update 失敗 |

---

### DELETE /api/admin/articles/:id

永久刪除指定文章。

#### Path Parameter

| 參數 | 說明 |
|------|------|
| `id` | 文章 UUID |

#### Response `200`

```json
{ "ok": true }
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `400` | `id` 缺少 |
| `500` | Supabase delete 失敗 |

---

### POST /api/admin/seed-articles

一次性植入 5 篇範例文章（供初始化或測試用途）。**重複執行會新增重複資料，正式上線後請勿再呼叫。**

#### Response `200`

```json
{ "ok": true, "inserted": 5 }
```

---

### GET /api/admin/users-list

取得所有後台管理帳號列表（從 Supabase Auth 讀取）。

#### Response `200`

```json
[
  {
    "id":              "uuid",
    "email":           "admin@rra.org.tw",
    "role":            "admin",
    "last_sign_in_at": "2026-03-29T09:00:00.000Z",
    "created_at":      "2025-01-01T00:00:00.000Z"
  },
  {
    "id":              "uuid",
    "email":           "editor@rra.org.tw",
    "role":            "editor",
    "last_sign_in_at": "2026-03-28T14:30:00.000Z",
    "created_at":      "2025-06-01T00:00:00.000Z"
  }
]
```

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | string (UUID) | Supabase Auth User ID |
| `email` | string | 登入 Email |
| `role` | string | `admin` / `editor` / `viewer` |
| `last_sign_in_at` | string | 最後登入時間（ISO 8601） |
| `created_at` | string | 帳號建立時間 |

---

### POST /api/admin/users

建立新管理員帳號。

#### Request Body

```json
{
  "email":    "neweditor@rra.org.tw",
  "password": "SecurePass123",
  "role":     "editor"
}
```

| 欄位 | 型別 | 必填 | 說明 |
|------|------|------|------|
| `email` | string | ✅ | 登入 Email |
| `password` | string | ✅ | 初始密碼（至少 6 字元） |
| `role` | string | — | `admin` / `editor` / `viewer`，預設 `viewer` |

#### Response `200`

```json
{
  "id":    "uuid",
  "email": "neweditor@rra.org.tw",
  "role":  "editor"
}
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `400` | `email` 或 `password` 缺少 |
| `500` | Supabase Auth 建立失敗（如 Email 已存在） |

> **說明：** 帳號建立後 Email 已自動確認（`email_confirm: true`），無需驗證信即可登入。

---

### PUT /api/admin/users/:id

更新指定管理員的 Email、密碼或角色。

#### Path Parameter

| 參數 | 說明 |
|------|------|
| `id` | Supabase Auth User UUID |

#### Request Body

```json
{
  "email":    "newemail@rra.org.tw",
  "password": "NewPassword456",
  "role":     "viewer"
}
```

| 欄位 | 型別 | 必填 | 說明 |
|------|------|------|------|
| `email` | string | — | 新 Email（省略則不變更） |
| `password` | string | — | 新密碼（省略則不變更） |
| `role` | string | — | 新角色 |

#### Response `200`

```json
{
  "id":    "uuid",
  "email": "newemail@rra.org.tw",
  "role":  "viewer"
}
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `500` | Supabase Auth 更新失敗 |

---

### DELETE /api/admin/users/:id

永久刪除指定管理員帳號。

#### Path Parameter

| 參數 | 說明 |
|------|------|
| `id` | Supabase Auth User UUID |

#### Response `200`

```json
{ "ok": true }
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `500` | Supabase Auth 刪除失敗 |

> **注意：** 前端會阻擋刪除當前登入帳號，但 API 本身無此限制，請在呼叫前自行確認。

---

### GET /api/admin/role-permissions

取得角色權限設定，資料來自 `site_settings`（`key = 'role_permissions'`）。

#### Response `200`

```json
{
  "admin":  { "contacts": "edit", "members": "edit", "articles": "edit", "pillars": "edit", "sdg": "edit", "impact": "edit", "action": "edit", "settings": "edit", "accounts": "edit" },
  "editor": { "contacts": "edit", "members": "view", "articles": "edit", "pillars": "edit", "sdg": "edit", "impact": "edit", "action": "edit", "settings": "view", "accounts": "none" },
  "viewer": { "contacts": "view", "members": "view", "articles": "view", "pillars": "view", "sdg": "view", "impact": "view", "action": "view", "settings": "view", "accounts": "none" }
}
```

> 若無自訂設定，回傳 `null`，前端將使用硬編碼的預設值（`DEFAULT_PERMISSIONS`）。

---

### PUT /api/admin/role-permissions

儲存角色權限設定。

#### Request Body

格式與 `GET` 回傳相同的完整權限物件：

```json
{
  "admin":  { "contacts": "edit", "members": "edit", "...": "edit" },
  "editor": { "contacts": "edit", "members": "view", "accounts": "none", "...": "..." },
  "viewer": { "contacts": "view", "...": "view", "accounts": "none" }
}
```

#### Response `200`

```json
{ "ok": true }
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `500` | Supabase upsert 失敗 |

---

### PUT /api/admin/sdg-settings

儲存 SDG 方塊設定。

#### Request Body

```json
[
  { "no": 7,  "color": "#FCC30B" },
  { "no": 13, "color": "#3F7E44" }
]
```

> 必須為非空陣列（`Array.isArray(body) && body.length > 0`），否則回傳 `400`。

#### Response `200`

```json
{ "ok": true }
```

#### 錯誤

| 狀態碼 | 原因 |
|--------|------|
| `400` | 非陣列或空陣列 |
| `500` | Supabase upsert 失敗 |

---

### PUT /api/admin/pillars-content

儲存「四大核心領域」多語系內容。

#### Request Body

```json
{
  "zh-TW": { "badge": "...", "title": "...", "description": "...", "cards": [...] },
  "en":    { "...": "..." },
  "ja":    { "...": "..." }
}
```

> 必須為物件（非 null），否則回傳 `400`。

#### Response `200`

```json
{ "ok": true }
```

---

### PUT /api/admin/impact-content

儲存「實際成效」多語系內容。

#### Request Body

格式參考 `GET /api/impact-content` 回傳結構。

#### Response `200`

```json
{ "ok": true }
```

---

### PUT /api/admin/action-content

儲存「行動方案」多語系內容。

#### Request Body

格式參考 `GET /api/action-content` 回傳結構。

#### Response `200`

```json
{ "ok": true }
```

---

### PUT /api/admin/about-content

儲存「關於協會」多語系內容。

#### Request Body

格式參考 `GET /api/about-content` 回傳結構。

#### Response `200`

```json
{ "ok": true }
```

---

## 6. 資料模型

### contacts（聯絡表單）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | uuid | 主鍵（自動產生） |
| `name` | text | 聯絡人姓名 |
| `email` | text | 電子郵件 |
| `org_type` | text | 機構類型 |
| `topic` | text | 主題 |
| `message` | text | 訊息內容 |
| `status` | text | `pending` / `replied` |
| `created_at` | timestamptz | 建立時間 |

---

### members（會員）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | uuid | 主鍵（自動產生） |
| `name` | text | 姓名 |
| `email` | text | 電子郵件（唯一） |
| `phone` | text | 電話 |
| `member_type` | text | `企業會員` / `個人會員` / `政府機構` |
| `status` | text | `active` / `inactive` |
| `created_at` | timestamptz | 建立時間 |

---

### articles（文章）

| 欄位 | 型別 | 說明 |
|------|------|------|
| `id` | uuid | 主鍵（自動產生） |
| `title` | text | 標題 |
| `excerpt` | text | 摘要 |
| `content` | text | 本文 |
| `cover_url` | text | 封面圖片 URL |
| `tags` | text[] | 標籤陣列 |
| `published` | boolean | 是否發布 |
| `created_at` | timestamptz | 建立時間 |
| `updated_at` | timestamptz | 更新時間 |

---

### site_settings（網站設定）

所有 CMS 內容設定共用此資料表，以 `key` 區分。

| 欄位 | 型別 | 說明 |
|------|------|------|
| `key` | text | 主鍵，設定識別碼 |
| `value` | jsonb | 設定內容（任意 JSON） |
| `updated_at` | timestamptz | 更新時間 |

**已使用的 key 清單：**

| key | 對應 API |
|-----|----------|
| `about_content` | 關於協會多語系內容 |
| `pillars_content` | 四大核心領域多語系內容 |
| `sdg_blocks` | SDG 方塊陣列 |
| `impact_content` | 實際成效多語系內容 |
| `action_content` | 行動方案多語系內容 |
| `role_permissions` | 角色權限設定物件 |

---

## 7. Supabase 工具函式

所有 API handler 透過 `server/utils/supabase.ts` 取得具有完整權限的 Supabase client。

```typescript
// server/utils/supabase.ts
import { createClient } from '@supabase/supabase-js'

export function getSupabaseAdmin() {
  const config = useRuntimeConfig()
  const url =
    process.env.SUPABASE_URL ||
    process.env.NUXT_PUBLIC_SUPABASE_URL ||
    config.public.supabaseUrl

  const key =
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.NUXT_SUPABASE_SERVICE_KEY ||
    config.supabaseServiceKey

  return createClient(url, key)
}
```

此 client 使用 **Service Role Key**，可繞過 RLS（Row Level Security）直接操作所有資料表。

> **⚠️ 安全提示：** Service Key 絕不能暴露於前端，僅限在 `server/` 目錄下的 API handler 使用。

### 環境變數優先順序

| 優先級 | URL 變數 | Key 變數 |
|--------|----------|----------|
| 1（最高） | `SUPABASE_URL` | `SUPABASE_SERVICE_KEY` |
| 2 | `NUXT_PUBLIC_SUPABASE_URL` | `NUXT_SUPABASE_SERVICE_KEY` |
| 3 | `runtimeConfig.public.supabaseUrl` | `runtimeConfig.supabaseServiceKey` |

---

*API 文件由 Claude Sonnet 4.6 自動生成 | RRA 資源再生協會 | 2026-03-30*
