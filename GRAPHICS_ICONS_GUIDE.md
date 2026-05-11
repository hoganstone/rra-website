# 網站圖形、圖示與指標元件說明

> 本文件整理 RRA 網站所有圖形資源、圖示系統、視覺指標元件的來源、技術與使用說明。

---

## 目錄

1. [圖示系統（Icon System）](#1-圖示系統)
2. [UI 元件庫](#2-ui-元件庫)
3. [視覺指標元件](#3-視覺指標元件)
4. [圖形資源與影像](#4-圖形資源與影像)
5. [自訂 SVG 與動畫圖形](#5-自訂-svg-與動畫圖形)
6. [SDG 目標視覺區塊](#6-sdg-目標視覺區塊)
7. [設計 Token 與配色](#7-設計-token-與配色)
8. [動畫效果](#8-動畫效果)

---

## 1. 圖示系統

### 來源

| 屬性 | 說明 |
|------|------|
| **套件名稱** | `lucide-vue-next` |
| **版本** | v0.441.0 |
| **套件類型** | SVG 圖示庫（Vue 3 元件形式） |
| **官方網站** | https://lucide.dev |
| **授權** | ISC License |

### 技術說明

Lucide Vue Next 將每個圖示封裝為 Vue 3 元件，以內嵌 SVG 方式渲染，支援 `size`、`color`、`stroke-width` 等 Props。

```vue
<!-- 基本使用 -->
<script setup>
import { Leaf, TrendingUp, Users } from 'lucide-vue-next'
</script>

<template>
  <Leaf :size="24" color="#10b981" :stroke-width="1.5" />
</template>
```

### 圖示清單（依功能分類）

#### 導覽與介面
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Menu` | 漢堡選單（手機版） |
| `X` | 關閉按鈕 |
| `ChevronDown` | 下拉展開指示 |
| `ChevronRight` | 列表項目箭頭 |
| `Globe` | 語言切換 |
| `ExternalLink` | 外部連結 |
| `LayoutDashboard` | 後台儀表板導覽 |
| `LayoutGrid` / `Grid3x3` | 格狀排版示意 |
| `Layers` | 多層結構示意 |
| `Eye` / `EyeOff` | 顯示/隱藏密碼 |

#### 組織與商業
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Building2` | 企業組織 |
| `Landmark` | 政府機構 |
| `Users` | 會員、群組 |
| `UserPlus` | 新增會員 |
| `UserCog` | 帳號管理 |
| `Briefcase` | 商業服務 |
| `Truck` | 物流運輸 |
| `Factory` | 製造業 |
| `ShoppingBag` | 零售業 |

#### 環境與永續
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Leaf` | 生態指標、ESG 主題 |
| `Sprout` | 永續發展 |
| `Trees` / `TreePine` | 森林、植樹 |
| `Recycle` | 循環經濟 |
| `Wind` | 風能、再生能源 |
| `Droplets` | 水資源 |
| `Waves` | 海洋保護 |
| `FlameKindling` | 能源 |
| `Zap` | 電力、能效 |

#### 分析與財務
| 圖示名稱 | 用途位置 |
|---------|---------|
| `TrendingUp` | 統計趨勢 |
| `BarChart2` / `BarChart3` | 圖表示意 |
| `Coins` | 費用、金融 |
| `Calculator` | 碳計算器 |

#### 文件與通訊
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Mail` | 聯絡表單 |
| `Newspaper` | 最新消息 |
| `FileText` | 文件說明 |
| `FileCheck` | 表單確認 |
| `FileDown` | 下載文件 |
| `Calendar` | 日期、活動 |

#### 操作與狀態
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Plus` / `PlusCircle` | 新增 |
| `Minus` | 減少、折疊 |
| `Trash2` | 刪除 |
| `Check` | 確認、完成 |
| `AlertCircle` / `AlertTriangle` | 警告提示 |
| `Save` | 儲存 |
| `Edit3` | 編輯 |
| `Loader2` | 載入中（旋轉動畫） |
| `LogIn` / `LogOut` | 登入/登出 |
| `ArrowLeft` / `ArrowRight` | 方向操作 |

#### 功能特性
| 圖示名稱 | 用途位置 |
|---------|---------|
| `Lock` | 權限保護 |
| `Info` | 說明提示 |
| `ToggleLeft` / `ToggleRight` | 開關切換 |
| `PlayCircle` | 播放、觀看 |
| `Clock` | 時間、期限 |
| `GraduationCap` | 教育、訓練 |
| `SunMedium` | 太陽能 |
| `Heart` | 健康 |
| `Award` | 獎項、認證 |
| `Shield` | 保護、安全 |
| `Star` | 評分、亮點 |
| `Target` | 目標設定 |

---

## 2. UI 元件庫

### shadcn-nuxt

| 屬性 | 說明 |
|------|------|
| **套件名稱** | `shadcn-nuxt` |
| **版本** | v0.10.4 |
| **官方網站** | https://www.shadcn-vue.com |
| **元件目錄** | `./components/ui/` |
| **設定檔** | `nuxt.config.ts` |

**用途：** 提供無障礙的通用 UI 基礎元件（按鈕、對話框、表單等），搭配 Tailwind CSS 自訂樣式。

**設定方式（nuxt.config.ts）：**
```ts
shadcn: {
  prefix: '',
  componentDir: './components/ui'
}
```

### Radix Vue

| 屬性 | 說明 |
|------|------|
| **套件名稱** | `radix-vue` |
| **版本** | v1.9.9 |
| **用途** | shadcn-nuxt 的底層 headless 元件原語 |

---

## 3. 視覺指標元件

所有指標元件均以 **純 HTML + Tailwind CSS** 自製，未使用專用圖表套件。

### 3.1 統計卡片（Stat Cards）

**位置：** `pages/admin/index.vue`、`components/public/ImpactSection.vue`

**樣式：** 4 欄網格，每卡包含：
- Lucide 圖示（彩色圓形背景）
- 主要數值（大字體）
- 說明標籤
- 趨勢百分比（顏色區分漲跌）

```vue
<!-- 管理後台統計卡片範例 -->
<div class="grid grid-cols-4 gap-6">
  <div class="bg-white rounded-xl p-6 shadow-sm">
    <div class="flex items-center justify-between">
      <div>
        <p class="text-gray-500 text-sm">總會員數</p>
        <p class="text-3xl font-bold text-gray-800">248</p>
        <p class="text-green-500 text-sm mt-1">↑ 12% 較上月</p>
      </div>
      <div class="bg-green-100 p-3 rounded-full">
        <Users class="text-green-600" :size="24" />
      </div>
    </div>
  </div>
</div>
```

### 3.2 進度條指標（Progress Bars）

**位置：** `pages/admin/index.vue`（會員類型分佈）、`components/public/CarbonCalculator.vue`（淨零時程）

**用法：** 動態寬度（`style="width: {percentage}%"`）搭配漸層背景。

```vue
<!-- 會員類型分佈進度條 -->
<div class="flex items-center gap-3">
  <span class="text-sm text-gray-600 w-16">企業</span>
  <div class="flex-1 bg-gray-100 rounded-full h-2">
    <div
      class="bg-gradient-to-r from-eco-green to-ocean-blue h-2 rounded-full"
      :style="{ width: memberTypePercentage + '%' }"
    ></div>
  </div>
  <span class="text-sm font-medium">{{ memberTypePercentage }}%</span>
</div>
```

### 3.3 時間軸指標（Timeline）

**位置：** `components/public/AboutSection.vue`（組織發展里程碑）、`components/public/CarbonCalculator.vue`（淨零目標）

**里程碑年份（AboutSection）：**
- 2015 — 組織創立
- 2018 — 擴大影響
- 2021 — 里程碑達成
- 2024 — 持續成長

**淨零時程（CarbonCalculator）：**
- 2025、2030、2040、2050

```vue
<!-- 時間軸元件 -->
<div class="relative">
  <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-eco-green/20"></div>
  <div v-for="item in timeline" class="flex gap-4 mb-6">
    <div class="w-8 h-8 rounded-full bg-eco-green flex items-center justify-center text-white text-xs font-bold z-10">
      {{ item.year.toString().slice(-2) }}
    </div>
    <div>
      <p class="font-bold text-eco-dark">{{ item.year }}</p>
      <p class="text-gray-600 text-sm">{{ item.description }}</p>
    </div>
  </div>
</div>
```

### 3.4 衝擊指標格（Impact Grid）

**位置：** `components/public/ImpactSection.vue`

**版面：** 2×2 格，每格含 Lucide 圖示 + 大數字 + 說明文字。

---

## 4. 圖形資源與影像

### 相片影像

| 來源 | 說明 |
|------|------|
| **Unsplash** | 所有展示用相片（免費商業授權） |
| **引入方式** | 外部 URL，直接寫入 `<img src="...">` 或 CSS `background-image` |

> **注意：** 正式上線前，建議將影像下載至 `public/images/` 目錄，避免依賴外部服務。

### 靜態公開資源

| 路徑 | 說明 |
|------|------|
| `public/robots.txt` | 搜尋引擎爬蟲設定 |
| `public/sitemap.xml` | 網站地圖 |

目前 `public/` 及 `assets/` 目錄內**無獨立 SVG 或圖片檔**，所有圖示均以 Lucide Vue Next 元件動態渲染。

---

## 5. 自訂 SVG 與動畫圖形

### HeroSection 動態背景

**位置：** `components/public/HeroSection.vue`（第 7–33 行）

以內嵌 `<div>` 搭配 Tailwind 動畫模擬 SVG 圖形效果：

```vue
<!-- 浮動漸層圓形 -->
<div class="absolute top-20 right-20 w-72 h-72 bg-eco-green/10 rounded-full animate-float blur-3xl"></div>
<div class="absolute bottom-20 left-20 w-96 h-96 bg-ocean-blue/10 rounded-full animate-pulse-slow blur-3xl"></div>

<!-- 旋轉同心圓 -->
<div class="absolute inset-0 flex items-center justify-center">
  <div class="w-[600px] h-[600px] rounded-full border border-eco-green/10 animate-spin-slow"></div>
  <div class="absolute w-[400px] h-[400px] rounded-full border border-ocean-blue/10 animate-spin-slow" style="animation-direction: reverse"></div>
</div>
```

### 玻璃擬態效果（Glass-morphism）

**位置：** `assets/css/main.css`（第 62–67 行）

```css
.glass-effect {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

**使用元件：** Navbar、卡片元件

### 漸層文字（Gradient Text）

**位置：** `assets/css/main.css`（第 69–74 行）

```css
.text-gradient {
  background: linear-gradient(135deg, #10b981, #0ea5e9);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}
```

---

## 6. SDG 目標視覺區塊

**位置：** `components/public/PillarsSection.vue`

展示 8 個聯合國永續發展目標（SDG），以色塊格狀呈現。

### 顏色對照表（官方 SDG 色碼）

| SDG 編號 | 目標名稱 | 色碼 |
|---------|---------|------|
| 7 | 可負擔的清潔能源 | `#FCC30B` 黃色 |
| 9 | 工業、創新和基礎設施 | `#F36D25` 橘色 |
| 11 | 永續城市和社區 | `#F99D26` 淡橘 |
| 12 | 負責任的消費和生產 | `#CF8D2A` 褐色 |
| 13 | 氣候行動 | `#3F7E44` 深綠 |
| 14 | 水下生命 | `#0A97D9` 藍色 |
| 15 | 陸地生命 | `#56C02B` 萊姆綠 |
| 17 | 促進目標實現的夥伴關係 | `#19486A` 深藍 |

```vue
<!-- SDG 格狀元件範例 -->
<div class="grid grid-cols-4 gap-2">
  <div
    v-for="sdg in sdgGoals"
    :key="sdg.no"
    class="aspect-square rounded-lg flex items-center justify-center text-white font-bold text-lg"
    :style="{ backgroundColor: sdg.color }"
  >
    {{ sdg.no }}
  </div>
</div>
```

---

## 7. 設計 Token 與配色

**設定檔：** `tailwind.config.js`

### 自訂顏色

```js
colors: {
  'eco-green':  '#10B981',  // 主綠色（永續主題）
  'eco-dark':   '#064E3B',  // 深綠（強調、標題）
  'eco-light':  '#D1FAE5',  // 淺綠（背景、標籤）
  'earth-brown':'#92400E',  // 大地棕（輔助色）
  'ocean-blue': '#0EA5E9',  // 海洋藍（次要主題色）
}
```

### 自訂元件 Class

| Class 名稱 | 效果 |
|-----------|------|
| `.glass-effect` | 玻璃擬態（blur + 半透明） |
| `.text-gradient` | eco-green → ocean-blue 漸層文字 |
| `.card-hover` | 卡片 hover 上浮陰影 |
| `.scroll-reveal` | 捲動進入淡入動畫 |
| `.section-title` | 大型章節標題樣式 |
| `.badge-eco` | 環保主題標籤 |

---

## 8. 動畫效果

### Tailwind 自訂動畫

**設定檔：** `tailwind.config.js`

| 動畫名稱 | 時間 | 效果 | 使用位置 |
|---------|------|------|---------|
| `animate-float` | 6s ease-in-out ∞ | 上下浮動 | HeroSection 背景圓形 |
| `animate-pulse-slow` | 4s cubic-bezier ∞ | 緩慢脈衝 | 背景裝飾圓形 |
| `animate-spin-slow` | 12s linear ∞ | 緩慢旋轉 | HeroSection 同心圓 |
| `animate-fade-up` | 0.8s ease-out | 淡入上移 | 頁面元素進場 |
| `animate-spin` (Lucide) | 1s linear ∞ | 旋轉 | `Loader2` 載入圖示 |

### GSAP 動畫

| 屬性 | 說明 |
|------|------|
| **套件名稱** | `gsap` |
| **版本** | v3.12.5 |
| **用途** | 進階動畫序列、捲動觸發效果 |
| **引入方式** | 按需 import，未全域配置 |

```js
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
gsap.from('.section-title', {
  scrollTrigger: '.section-title',
  y: 30,
  opacity: 0,
  duration: 0.8
})
```

---

## 快速查詢索引

| 需求 | 解決方案 | 檔案位置 |
|------|---------|---------|
| 新增圖示 | 從 lucide-vue-next import | 任何 .vue 檔 |
| 修改圖示顏色 | `color` prop 或 Tailwind class | 元件內 |
| 新增統計卡片 | 複製 Stat Card 樣式 | `pages/admin/index.vue` |
| 修改 SDG 顏色 | sdgGoals 陣列 | `components/public/PillarsSection.vue` |
| 調整動畫速度 | keyframes 設定 | `tailwind.config.js` |
| 新增影像 | 放入 `public/images/` | `public/images/` |
| 修改主題色 | colors 設定 | `tailwind.config.js` |

---

*最後更新：2026-03-30*
