# Vue 3 / Nuxt 3 語法摘錄

本專案（RRA 網站）所使用的 Vue 3 / Nuxt 3 語法模式整理。

---

## 1. `<script setup lang="ts">` — Composition API 基本結構

所有元件一律採用 `<script setup>` 寫法，不需要 `export default`。

```vue
<script setup lang="ts">
const activeLang = ref('zh-TW')   // 響應式變數
const saving = ref(false)
</script>
```

---

## 2. Nuxt 3 Auto-imports（不需手動 import）

| 函式 | 用途 |
|------|------|
| `ref()` | 響應式基本值 |
| `computed()` | 衍生計算值（唯讀） |
| `watchEffect()` | 自動追蹤依賴的副作用 |
| `useI18n()` | 多語系（`t(key)`, `locale`） |
| `useFetch()` | SSR 友好的資料抓取 |
| `useAsyncData()` | 帶 key 的非同步資料（可去重） |
| `$fetch()` | 命令式 API 呼叫（按鈕觸發等） |
| `useRoute()` | 當前路由資訊 |
| `useSupabaseUser()` | Supabase 登入使用者 |
| `definePageMeta()` | 頁面 layout / middleware 設定 |
| `useHead()` | 設定頁面 `<title>` 等 |

---

## 3. `computed` — 多層衍生值

```ts
// 依目前語系取資料
const lang = computed(() => dbContent.value?.[locale.value])

// DB 有值用 DB，沒有就 fallback 到 i18n 翻譯
const sectionBadge = computed(() => lang.value?.badge ?? t('about.badge'))
```

`??` 運算子：左側為 `null` / `undefined` 時才取右側值。

---

## 4. `useFetch` / `useAsyncData` — 伺服器端資料抓取

```ts
// 頁面載入時執行（SSR 友好）
const { data: aboutData } = await useFetch<FormData | null>('/api/about-content', {
  default: () => null   // 載入中的預設值
})

// 帶 key 的版本（composable 內使用，避免重複請求）
const { data: permissionsConfig } = useAsyncData<PermissionsConfig | null>(
  'role-permissions',                          // 快取 key
  () => $fetch('/api/admin/role-permissions'),
  { default: () => null }
)
```

---

## 5. `watchEffect` — 監聽 DB 資料回填表單

```ts
watchEffect(() => {
  if (dbData.value) {
    for (const lang of LANGS.map(l => l.code)) {
      if (dbData.value[lang]) form.value[lang] = dbData.value[lang]
    }
  }
})
```

自動追蹤 `dbData.value`，一旦 API 回傳就同步到 `form`。

---

## 6. `$fetch` — 命令式 API 呼叫（儲存按鈕）

```ts
async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/about-content', { method: 'PUT', body: form.value })
    alert('已儲存！')
  } catch {
    alert('儲存失敗')
  }
  saving.value = false
}
```

---

## 7. Template 指令

```vue
<!-- v-for + :key -->
<div v-for="item in timeline" :key="item.year">{{ item.year }}</div>

<!-- v-model：雙向綁定 -->
<input v-model="form[activeLang].badge" type="text" />

<!-- v-if / v-else-if -->
<img v-if="form[activeLang].image_url" :src="form[activeLang].image_url" />

<!-- :class 動態樣式（三元運算） -->
<button :class="activeLang === lang.code ? 'bg-eco-green text-white' : 'bg-white/5'">

<!-- :class 物件語法（active 狀態） -->
<NuxtLink :class="{ active: route.path === item.to }">

<!-- @click / @input 事件 -->
<button @click="addTimelineItem">新增</button>
<textarea @input="form[activeLang].certifications = ($event.target as HTMLTextAreaElement).value.split('\n')">
```

---

## 8. `<template v-for>` — 不產生額外 DOM

```vue
<template v-for="item in navItems" :key="item.to">
  <NuxtLink v-if="permFor(item.feature) !== 'none'" :to="item.to">
    ...
  </NuxtLink>
</template>
```

`<template>` 只是群組容器，不會渲染成實際 DOM 元素。

---

## 9. 動態元件 `<component :is>`

```vue
<component :is="item.icon" class="w-5 h-5" />
```

`item.icon` 是從 `lucide-vue-next` 引入的元件物件，動態決定渲染哪個 icon。

---

## 10. Composable（`composables/useAdminPermission.ts`）

```ts
export const useAdminPermission = () => {
  const user = useSupabaseUser()
  const currentRole = computed<string>(() => user.value?.user_metadata?.role ?? 'admin')

  function can(feature: Feature, action: Permission = 'edit'): boolean {
    const rolePerms = config.value[currentRole.value] ?? config.value.viewer
    const perm = rolePerms?.[feature] ?? 'none'
    if (action === 'view') return perm === 'edit' || perm === 'view'
    if (action === 'edit') return perm === 'edit'
    return false
  }

  return { currentRole, config, can, permFor }
}
```

在任何元件中直接呼叫即可使用：

```ts
const { can, permFor } = useAdminPermission()
```

---

## 11. `definePageMeta` + `useHead`

```ts
// 套用 layouts/admin.vue，並經過 middleware/admin.ts 路由守衛
definePageMeta({ layout: 'admin', middleware: 'admin' })

// 設定頁面 <title>
useHead({ title: '關於協會 | RRA 後台' })
```

---

## 12. TypeScript 型別定義（local types）

```ts
type TimelineItem = { year: string; desc: string }

type LangData = {
  badge: string; title1: string; title2: string
  desc1: string; desc2: string
  certifications: string[]
  timeline: TimelineItem[]
}

type FormData = Record<string, LangData>   // key 為語系 code，如 'zh-TW'

const form = ref<FormData>(JSON.parse(JSON.stringify(DEFAULTS)))
```

---

## 核心模式總結

| 情境 | 用法 |
|------|------|
| 頁面載入抓資料 | `useFetch` / `useAsyncData` |
| 按鈕觸發送資料 | `$fetch` |
| 本地響應式狀態 | `ref` |
| 衍生計算邏輯 | `computed` |
| 監聽並同步資料 | `watchEffect` |
| 跨元件共用邏輯 | composable（`composables/` 目錄） |
| 多語系文字 | `useI18n()` → `t(key)` + `locale` |
| 頁面 layout / 守衛 | `definePageMeta` |
