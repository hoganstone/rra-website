<template>
  <div class="space-y-8">
    <!-- Language Tabs -->
    <div class="flex gap-2">
      <button
        v-for="lang in LANGS"
        :key="lang.code"
        class="px-4 py-2 rounded-xl text-sm font-medium transition-all"
        :class="activeLang === lang.code ? 'bg-eco-green text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'"
        @click="activeLang = lang.code"
      >
        {{ lang.label }}
      </button>
    </div>

    <!-- Section Header -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">區塊標題</h3>
      <div>
        <label class="block text-xs text-gray-500 mb-1">Badge 標籤</label>
        <input v-model="form[activeLang].badge" type="text" class="admin-input" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">主標題</label>
        <input v-model="form[activeLang].title" type="text" class="admin-input" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">描述</label>
        <input v-model="form[activeLang].desc" type="text" class="admin-input" />
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">數據統計（4 格）</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div
          v-for="(stat, i) in form[activeLang].stats"
          :key="i"
          class="bg-white/5 rounded-xl p-4 space-y-3"
        >
          <div class="flex items-center gap-2">
            <span class="text-xs text-gray-500">卡片 {{ i + 1 }}</span>
            <!-- Color theme picker -->
            <div class="flex gap-1 ml-auto">
              <button
                v-for="theme in COLOR_THEMES"
                :key="theme.id"
                class="w-5 h-5 rounded-full border-2 transition-all"
                :style="`background-color: ${theme.dot}`"
                :class="stat.theme === theme.id ? 'border-white scale-110' : 'border-transparent'"
                @click="stat.theme = theme.id"
              />
            </div>
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">數值</label>
            <input v-model="stat.value" type="text" class="admin-input" placeholder="50+" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">說明文字</label>
            <input v-model="stat.label" type="text" class="admin-input" />
          </div>
          <!-- Icon picker -->
          <div>
            <label class="block text-xs text-gray-500 mb-2">圖示</label>
            <div class="grid grid-cols-8 gap-1">
              <button
                v-for="(ico, name) in ICON_MAP"
                :key="name"
                class="p-1.5 rounded-lg transition-all flex items-center justify-center"
                :class="stat.icon === name ? 'bg-eco-green/30 ring-1 ring-eco-green' : 'hover:bg-white/10'"
                @click="stat.icon = name"
              >
                <component :is="ico" class="w-4 h-4 text-gray-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Project Cards -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">專案展示（3 張圖卡）</h3>
      <div class="space-y-4">
        <div
          v-for="(proj, i) in form[activeLang].projects"
          :key="i"
          class="bg-white/5 rounded-xl p-4 space-y-3"
        >
          <span class="text-xs text-gray-500">專案 {{ i + 1 }}</span>
          <div>
            <label class="block text-xs text-gray-500 mb-1">圖片 URL</label>
            <input v-model="proj.image" type="url" class="admin-input" placeholder="https://..." />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">類別標籤</label>
            <input v-model="proj.category" type="text" class="admin-input" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">標題</label>
            <input v-model="proj.title" type="text" class="admin-input" />
          </div>
          <div>
            <label class="block text-xs text-gray-500 mb-1">描述</label>
            <input v-model="proj.desc" type="text" class="admin-input" />
          </div>
        </div>
      </div>
    </div>

    <!-- Partners -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">合作夥伴</h3>
      <div>
        <label class="block text-xs text-gray-500 mb-1">標題</label>
        <input v-model="form[activeLang].partners_title" type="text" class="admin-input" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">描述</label>
        <input v-model="form[activeLang].partners_desc" type="text" class="admin-input" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-2">夥伴名稱（每行一個）</label>
        <textarea
          :value="form[activeLang].partners.map(p => p.name).join('\n')"
          rows="5"
          class="admin-input resize-none"
          @input="updatePartners(activeLang, ($event.target as HTMLTextAreaElement).value)"
        />
      </div>
    </div>

    <!-- Save Button -->
    <div class="flex justify-end">
      <button
        class="px-8 py-3 bg-eco-green text-white rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50"
        :disabled="saving"
        @click="save"
      >
        {{ saving ? '儲存中...' : '儲存變更' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  Waves, Trees, Recycle, Zap, Building2, Factory, Landmark, ShoppingBag, Truck,
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, TreePine, Users, BarChart2, Target,
  Globe, Wind, Droplets, FlameKindling, Star, Award, Shield,
} from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '實際成效 | RRA 後台' })

const LANGS = [
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en',    label: 'English' },
  { code: 'ja',    label: '日本語' },
]

const ICON_MAP: Record<string, Component> = {
  Waves, Trees, Recycle, Zap, Building2, Factory, Landmark, ShoppingBag, Truck,
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, TreePine, Users, BarChart2, Target,
  Globe, Wind, Droplets, FlameKindling, Star, Award, Shield,
}

const COLOR_THEMES = [
  { id: 'blue',   dot: '#3B82F6' },
  { id: 'green',  dot: '#22C55E' },
  { id: 'orange', dot: '#F97316' },
  { id: 'purple', dot: '#A855F7' },
  { id: 'teal',   dot: '#14B8A6' },
  { id: 'red',    dot: '#EF4444' },
]

type StatData    = { value: string; label: string; icon: string; theme: string }
type ProjectData = { image: string; category: string; title: string; desc: string }
type PartnerData = { name: string }
type LangData    = {
  badge: string; title: string; desc: string
  stats: StatData[]
  projects: ProjectData[]
  partners_title: string; partners_desc: string
  partners: PartnerData[]
}
type FormData = Record<string, LangData>

const DEFAULTS: FormData = {
  'zh-TW': {
    badge: '實際成效',
    title: '我們的永續影響力',
    desc: '透過具體行動，創造可量化的環境與社會效益',
    stats: [
      { value: '50+', label: '海洋清潔行動次數', icon: 'Waves',   theme: 'blue'   },
      { value: '100K', label: '種植樹木總數',      icon: 'Trees',   theme: 'green'  },
      { value: '85%',  label: '資源回收再利用率',  icon: 'Recycle', theme: 'orange' },
      { value: '1.2M', label: '減少碳排放（公噸）',icon: 'Zap',     theme: 'purple' },
    ],
    projects: [
      { image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80', category: '海洋保育', title: '海洋清潔計畫', desc: '結合企業志工與在地社群，共同守護海洋生態' },
      { image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80', category: '再生能源', title: '綠能轉型方案', desc: '協助企業導入太陽能與儲能系統，實現淨零目標' },
      { image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=600&auto=format&fit=crop&q=80', category: '循環經濟', title: '廢棄物資源化', desc: '建立完整的廢棄物分類與再製造供應鏈' },
    ],
    partners_title: '攜手合作夥伴',
    partners_desc: '與各界領袖共同推動永續轉型',
    partners: [
      { name: 'TechCorp' }, { name: 'GreenMfg' }, { name: 'EcoBank' },
      { name: 'RetailPlus' }, { name: 'LogiGreen' },
    ],
  },
  'en': {
    badge: 'Real Impact',
    title: 'Our Sustainability Impact',
    desc: 'Creating measurable environmental and social benefits through concrete actions',
    stats: [
      { value: '50+',  label: 'Ocean Cleanups',      icon: 'Waves',   theme: 'blue'   },
      { value: '100K', label: 'Trees Planted',        icon: 'Trees',   theme: 'green'  },
      { value: '85%',  label: 'Recycling Rate',       icon: 'Recycle', theme: 'orange' },
      { value: '1.2M', label: 'CO₂ Reduced (tons)',  icon: 'Zap',     theme: 'purple' },
    ],
    projects: [
      { image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80', category: 'Ocean Conservation', title: 'Ocean Cleanup Program', desc: 'Corporate volunteers and local communities protecting marine ecosystems together' },
      { image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80', category: 'Renewable Energy', title: 'Green Energy Transition', desc: 'Helping companies adopt solar and storage systems to achieve net-zero goals' },
      { image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=600&auto=format&fit=crop&q=80', category: 'Circular Economy', title: 'Waste Valorization', desc: 'Building complete waste classification and remanufacturing supply chains' },
    ],
    partners_title: 'Our Partners',
    partners_desc: 'Driving sustainable transformation with industry leaders',
    partners: [
      { name: 'TechCorp' }, { name: 'GreenMfg' }, { name: 'EcoBank' },
      { name: 'RetailPlus' }, { name: 'LogiGreen' },
    ],
  },
  'ja': {
    badge: '実際の成果',
    title: '私たちのサステナビリティへの影響',
    desc: '具体的な行動を通じて、測定可能な環境・社会的便益を創出します',
    stats: [
      { value: '50+',  label: '海洋清掃活動回数',   icon: 'Waves',   theme: 'blue'   },
      { value: '100K', label: '植樹総数',            icon: 'Trees',   theme: 'green'  },
      { value: '85%',  label: 'リサイクル率',        icon: 'Recycle', theme: 'orange' },
      { value: '1.2M', label: 'CO₂削減量（トン）', icon: 'Zap',     theme: 'purple' },
    ],
    projects: [
      { image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80', category: '海洋保護', title: '海洋クリーンアッププログラム', desc: '企業ボランティアと地域社会が共に海洋生態系を守る' },
      { image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80', category: '再生可能エネルギー', title: 'グリーンエネルギー転換', desc: '企業が太陽光・蓄電システムを導入し、ネットゼロを達成するよう支援' },
      { image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=600&auto=format&fit=crop&q=80', category: '循環型経済', title: '廃棄物の資源化', desc: '廃棄物分類と再製造サプライチェーンを構築' },
    ],
    partners_title: 'パートナー企業',
    partners_desc: '業界リーダーと共にサステナブルな変革を推進',
    partners: [
      { name: 'TechCorp' }, { name: 'GreenMfg' }, { name: 'EcoBank' },
      { name: 'RetailPlus' }, { name: 'LogiGreen' },
    ],
  },
}

const activeLang = ref('zh-TW')
const saving = ref(false)

// Deep clone defaults for reactive form
const form = ref<FormData>(JSON.parse(JSON.stringify(DEFAULTS)))

function updatePartners(lang: string, text: string) {
  form.value[lang].partners = text.split('\n').map(s => s.trim()).filter(Boolean).map(name => ({ name }))
}

// Load existing DB content
const { data: dbData } = await useFetch<FormData | null>('/api/impact-content', { default: () => null })
watchEffect(() => {
  if (dbData.value) {
    for (const lang of LANGS.map(l => l.code)) {
      if (dbData.value[lang]) form.value[lang] = dbData.value[lang]
    }
  }
})

async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/impact-content', { method: 'PUT', body: form.value })
    alert('已儲存！')
  } catch (e) {
    console.error(e)
    alert('儲存失敗')
  }
  saving.value = false
}
</script>

<style scoped>
.admin-input {
  @apply w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm
    focus:outline-none focus:border-eco-green transition-all;
}
</style>
