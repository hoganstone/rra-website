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

    <!-- Plan Cards -->
    <div
      v-for="(plan, i) in form[activeLang].plans"
      :key="i"
      class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-5"
    >
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">方案 {{ i + 1 }}</h3>
        <!-- Featured toggle -->
        <button
          type="button"
          class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs transition-all"
          :class="plan.featured ? 'bg-eco-green/20 text-eco-green' : 'bg-white/10 text-gray-400'"
          @click="setFeatured(i)"
        >
          <Star class="w-3 h-3" />
          {{ plan.featured ? '主打方案' : '設為主打' }}
        </button>
      </div>

      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs text-gray-500 mb-1">方案名稱</label>
          <input v-model="plan.title" type="text" class="admin-input" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">副標題</label>
          <input v-model="plan.subtitle" type="text" class="admin-input" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">價格</label>
          <input v-model="plan.price" type="text" class="admin-input" placeholder="NT$500 / 洽詢報價" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">價格單位（選填）</label>
          <input v-model="plan.priceUnit" type="text" class="admin-input" placeholder="/ 年" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">按鈕文字</label>
          <input v-model="plan.cta" type="text" class="admin-input" />
        </div>
        <div v-if="plan.featured">
          <label class="block text-xs text-gray-500 mb-1">主打標籤文字</label>
          <input v-model="plan.popularLabel" type="text" class="admin-input" placeholder="最受歡迎" />
        </div>
      </div>

      <!-- Features -->
      <div>
        <label class="block text-xs text-gray-500 mb-1">方案特色（每行一項）</label>
        <textarea
          :value="plan.features.join('\n')"
          rows="5"
          class="admin-input resize-none"
          @input="plan.features = ($event.target as HTMLTextAreaElement).value.split('\n').filter(s => s.trim())"
        />
      </div>

      <!-- Icon picker -->
      <div>
        <label class="block text-xs text-gray-500 mb-2">圖示</label>
        <div class="grid grid-cols-10 gap-1">
          <button
            v-for="(ico, name) in ICON_MAP"
            :key="name"
            class="p-2 rounded-lg transition-all flex items-center justify-center"
            :class="plan.icon === name ? 'bg-eco-green/30 ring-1 ring-eco-green' : 'hover:bg-white/10'"
            @click="plan.icon = name"
          >
            <component :is="ico" class="w-4 h-4 text-gray-300" />
          </button>
        </div>
      </div>

      <!-- Color theme -->
      <div>
        <label class="block text-xs text-gray-500 mb-2">色系</label>
        <div class="flex gap-3 flex-wrap">
          <button
            v-for="theme in COLOR_THEMES"
            :key="theme.id"
            class="flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-all"
            :class="plan.theme === theme.id ? 'border-white/40 text-white' : 'border-white/10 text-gray-500'"
            @click="plan.theme = theme.id"
          >
            <span class="w-3 h-3 rounded-full" :style="`background:${theme.dot}`" />
            {{ theme.label }}
          </button>
        </div>
      </div>
    </div>

    <!-- Save -->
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
  Building2, User, Landmark, Star, Briefcase, Heart, Globe, Users,
  Leaf, Zap, Shield, Award, Target, TrendingUp, Recycle, TreePine,
  HandshakeIcon, GraduationCap, Factory, Truck, ShoppingBag,
} from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '行動方案 | RRA 後台' })

const LANGS = [
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en',    label: 'English'  },
  { code: 'ja',    label: '日本語'   },
]

const ICON_MAP: Record<string, Component> = {
  Building2, User, Landmark, Star, Briefcase, Heart, Globe, Users,
  Leaf, Zap, Shield, Award, Target, TrendingUp, Recycle, TreePine,
  GraduationCap, Factory, Truck, ShoppingBag,
}

const COLOR_THEMES = [
  { id: 'blue',   label: '藍色',  dot: '#3B82F6' },
  { id: 'green',  label: '綠色',  dot: '#10B981' },
  { id: 'purple', label: '紫色',  dot: '#A855F7' },
  { id: 'orange', label: '橙色',  dot: '#F97316' },
  { id: 'teal',   label: '青色',  dot: '#14B8A6' },
  { id: 'pink',   label: '粉色',  dot: '#EC4899' },
]

type PlanData = {
  title: string; subtitle: string; price: string; priceUnit: string
  features: string[]; cta: string; featured: boolean
  icon: string; theme: string; popularLabel: string
}
type LangData = { badge: string; title: string; desc: string; plans: PlanData[] }
type FormData = Record<string, LangData>

const DEFAULTS: FormData = {
  'zh-TW': {
    badge: '加入我們', title: '選擇您的方案', desc: '無論您是企業、政府或個人，都能成為改變的力量',
    plans: [
      { title: '企業會員', subtitle: '適合中大型企業 ESG 轉型', price: '洽詢報價', priceUnit: '', icon: 'Building2', theme: 'blue', featured: false, popularLabel: '',
        features: ['ESG策略諮詢與輔導', '碳盤查與減量規劃', '供應鏈永續管理', '年度永續報告審查', '專屬顧問服務'], cta: '了解企業方案' },
      { title: '個人會員', subtitle: '關心環境的每一個人', price: 'NT$500', priceUnit: '/ 年', icon: 'User', theme: 'green', featured: true, popularLabel: '最受歡迎',
        features: ['永續生活工作坊', '志工活動優先參與', '環保商品折扣', '專屬會員活動', '電子報訂閱'], cta: '立即加入' },
      { title: '政府機構', subtitle: '公部門永續政策夥伴', price: '策略合作', priceUnit: '', icon: 'Landmark', theme: 'purple', featured: false, popularLabel: '',
        features: ['政策研究與建議', '永續城市規劃', '國際合作交流', '教育訓練課程', '跨部門協作'], cta: '聯繫洽談' },
    ],
  },
  'en': {
    badge: 'Join Us', title: 'Choose Your Plan', desc: 'Whether you are a company, government, or individual, you can be a force for change',
    plans: [
      { title: 'Corporate Member', subtitle: 'For mid to large enterprises ESG transformation', price: 'Contact Us', priceUnit: '', icon: 'Building2', theme: 'blue', featured: false, popularLabel: '',
        features: ['ESG strategy consulting', 'Carbon inventory & reduction planning', 'Supply chain sustainability', 'Annual sustainability report review', 'Dedicated consultant'], cta: 'Learn More' },
      { title: 'Individual Member', subtitle: 'For everyone who cares about the environment', price: 'NT$500', priceUnit: '/ year', icon: 'User', theme: 'green', featured: true, popularLabel: 'Most Popular',
        features: ['Sustainable living workshops', 'Priority volunteer activities', 'Eco-product discounts', 'Exclusive member events', 'Newsletter subscription'], cta: 'Join Now' },
      { title: 'Government', subtitle: 'Public sector sustainability policy partner', price: 'Partnership', priceUnit: '', icon: 'Landmark', theme: 'purple', featured: false, popularLabel: '',
        features: ['Policy research & recommendations', 'Sustainable city planning', 'International cooperation', 'Training courses', 'Cross-department collaboration'], cta: 'Contact Us' },
    ],
  },
  'ja': {
    badge: '参加する', title: 'プランを選択', desc: '企業・政府・個人を問わず、誰もが変革の力になれます',
    plans: [
      { title: '法人会員', subtitle: '中大規模企業のESG転換向け', price: 'お問い合わせ', priceUnit: '', icon: 'Building2', theme: 'blue', featured: false, popularLabel: '',
        features: ['ESG戦略コンサルティング', 'カーボンフットプリント調査・削減計画', 'サプライチェーン持続可能性管理', '年次サステナビリティレポート審査', '専任コンサルタント'], cta: '詳細を見る' },
      { title: '個人会員', subtitle: '環境を気にするすべての方へ', price: 'NT$500', priceUnit: '/ 年', icon: 'User', theme: 'green', featured: true, popularLabel: '最も人気',
        features: ['サステナブルライフワークショップ', 'ボランティア活動への優先参加', 'エコ商品割引', '会員限定イベント', 'ニュースレター購読'], cta: '今すぐ参加' },
      { title: '政府機関', subtitle: '公共部門の持続可能政策パートナー', price: '戦略提携', priceUnit: '', icon: 'Landmark', theme: 'purple', featured: false, popularLabel: '',
        features: ['政策研究・提言', '持続可能な都市計画', '国際協力・交流', '教育訓練プログラム', '部門横断協力'], cta: 'お問い合わせ' },
    ],
  },
}

const activeLang = ref('zh-TW')
const saving = ref(false)
const form = ref<FormData>(JSON.parse(JSON.stringify(DEFAULTS)))

function setFeatured(idx: number) {
  form.value[activeLang.value].plans.forEach((p, i) => { p.featured = i === idx })
}

const { data: dbData } = await useFetch<FormData | null>('/api/action-content', { default: () => null })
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
    await $fetch('/api/admin/action-content', { method: 'PUT', body: form.value })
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
