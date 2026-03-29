# RRA 資源再生協會 - 部署指南

## 技術架構

| 層次 | 技術 |
|------|------|
| 前端框架 | Nuxt 3 (Vue 3) |
| 樣式 | Tailwind CSS + shadcn/ui |
| 圖示 | Lucide Vue Next |
| 動畫 | GSAP / CSS Animations |
| 資料庫 | Supabase (PostgreSQL) |
| 認證 | Supabase Auth |
| 部署 | Vercel |

---

## 步驟一：建立 Supabase 專案

1. 前往 https://supabase.com 建立帳號並新增專案
2. 進入 **SQL Editor**，貼上 `supabase/schema.sql` 內容並執行
3. 至 **Project Settings > API** 複製以下值：
   - `Project URL` → `SUPABASE_URL`
   - `anon/public` key → `SUPABASE_KEY`
   - `service_role` key → `SUPABASE_SERVICE_KEY`

4. **建立管理員帳號**：
   - 至 **Authentication > Users > Add user**
   - 填入管理員 Email 和密碼
   - 此帳號用於登入後台 `/admin/login`

---

## 步驟二：本地開發

```bash
# 安裝依賴
cd rra-website
npm install

# 複製環境變數
cp .env.example .env

# 編輯 .env 填入 Supabase 資訊
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# 啟動開發伺服器
npm run dev
# 前台: http://localhost:3000
# 後台: http://localhost:3000/admin/login
```

---

## 步驟三：部署到 Vercel

```bash
# 安裝 Vercel CLI
npm i -g vercel

# 登入 Vercel
vercel login

# 部署
vercel --prod
```

或透過 **Vercel Dashboard**：
1. 至 https://vercel.com，點擊 **Add New Project**
2. 連接 Git 儲存庫
3. Framework: **Nuxt.js**
4. **Environment Variables** 填入：
   ```
   SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   SUPABASE_KEY=eyJ...
   SUPABASE_SERVICE_KEY=eyJ...
   SITE_URL=https://your-domain.vercel.app
   ```
5. 點擊 **Deploy**

---

## 頁面結構

### 前台 (Public)
| 路徑 | 說明 |
|------|------|
| `/` | 首頁（單頁式，含所有區塊） |

### 後台 (Admin) - 需登入
| 路徑 | 說明 |
|------|------|
| `/admin/login` | 管理員登入 |
| `/admin` | 儀表板總覽 |
| `/admin/contacts` | 聯絡表單管理 |
| `/admin/members` | 會員管理 |
| `/admin/articles` | 文章管理 |
| `/admin/settings` | 系統設定 |

### API Routes
| 路徑 | 方法 | 說明 |
|------|------|------|
| `/api/contact` | POST | 提交聯絡表單 |
| `/api/join` | POST | 申請加入會員 |
| `/api/admin/stats` | GET | 儀表板統計數據 |
| `/api/admin/contacts` | GET | 聯絡列表（需認證） |
| `/api/admin/members` | GET | 會員列表（需認證） |

---

## 資料庫表格

### contacts
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | UUID | 主鍵 |
| name | VARCHAR | 聯絡人姓名 |
| email | VARCHAR | 電子郵件 |
| org_type | VARCHAR | 組織類型 |
| topic | VARCHAR | 諮詢主題 |
| message | TEXT | 訊息內容 |
| status | VARCHAR | pending/replied/archived |
| created_at | TIMESTAMPTZ | 建立時間 |

### members
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | UUID | 主鍵 |
| name | VARCHAR | 姓名/組織名 |
| email | VARCHAR | 電子郵件（唯一） |
| phone | VARCHAR | 聯絡電話 |
| member_type | VARCHAR | 個人會員/企業會員/政府機構 |
| status | VARCHAR | active/inactive/pending |
| created_at | TIMESTAMPTZ | 加入時間 |

### articles
| 欄位 | 類型 | 說明 |
|------|------|------|
| id | UUID | 主鍵 |
| title | VARCHAR | 文章標題 |
| excerpt | TEXT | 摘要 |
| content | TEXT | 內文 |
| published | BOOLEAN | 是否發布 |
| cover_url | TEXT | 封面圖片 URL |

---

## 常見問題

**Q: 後台登入失敗？**
A: 確認 Supabase Authentication > Users 中有建立對應帳號，且 Email 認證已確認。

**Q: 表單送出後看不到資料？**
A: 確認 `SUPABASE_SERVICE_KEY` 環境變數設定正確（使用 service_role key，非 anon key）。

**Q: RLS policy 導致讀取失敗？**
A: 確認 SQL schema 中的 RLS policy 已正確建立，或暫時在 Supabase Dashboard 中關閉 RLS 進行測試。
