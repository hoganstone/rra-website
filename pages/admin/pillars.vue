<template>
  <div class="space-y-6 max-w-5xl">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-white">四大核心領域設定</h2>
        <p class="text-gray-400 text-sm mt-1">編輯首頁核心領域區塊的標題、說明與卡片內容</p>
      </div>
      <button
        :disabled="saving"
        class="bg-eco-green text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-eco-dark transition-all disabled:opacity-50 flex items-center gap-2"
        @click="save"
      >
        <Loader2 v-if="saving" class="w-4 h-4 animate-spin" />
        <Save v-else class="w-4 h-4" />
        {{ saving ? '儲存中...' : '儲存設定' }}
      </button>
    </div>

    <div v-if="saved" class="flex items-center gap-2 text-eco-green text-sm bg-eco-green/10 border border-eco-green/30 rounded-xl px-4 py-3">
      <CheckCircle class="w-4 h-4" />
      設定已儲存，前台將立即更新。
    </div>

    <!-- Language Tabs -->
    <div class="flex gap-2 border-b border-white/10 pb-0">
      <button
        v-for="loc in locales"
        :key="loc.code"
        class="px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all"
        :class="activeLang === loc.code
          ? 'bg-eco-green text-white'
          : 'text-gray-400 hover:text-white hover:bg-white/5'"
        @click="activeLang = loc.code"
      >
        {{ loc.name }}
      </button>
    </div>

    <!-- Section Header -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-bold text-gray-400 uppercase tracking-wider">區塊標題</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs text-gray-500 mb-1">標籤文字 (badge)</label>
          <input v-model="current.badge" type="text"
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-eco-green transition-all" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">主標題</label>
          <input v-model="current.title" type="text"
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-eco-green transition-all" />
        </div>
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">說明文字</label>
        <textarea v-model="current.desc" rows="2"
          class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-eco-green transition-all resize-none" />
      </div>
    </div>

    <!-- Cards -->
    <div class="grid md:grid-cols-2 gap-6">
      <div
        v-for="(card, i) in current.cards"
        :key="i"
        class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4"
      >
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-bold text-white">卡片 {{ i + 1 }}</h3>
          <!-- Color selector -->
          <div class="flex gap-1.5">
            <button
              v-for="c in colorOptions"
              :key="c.value"
              class="w-5 h-5 rounded-full border-2 transition-all"
              :class="card.color === c.value ? 'border-white scale-125' : 'border-transparent hover:scale-110'"
              :style="`background-color: ${c.hex}`"
              :title="c.label"
              @click="card.color = c.value"
            />
          </div>
        </div>

        <!-- Icon picker -->
        <div>
          <label class="block text-xs text-gray-500 mb-2">圖示</label>
          <div class="grid grid-cols-7 gap-1.5">
            <button
              v-for="ic in iconOptions"
              :key="ic.name"
              class="w-8 h-8 rounded-lg flex items-center justify-center transition-all"
              :class="card.icon === ic.name
                ? 'bg-eco-green text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/15 hover:text-white'"
              :title="ic.name"
              @click="card.icon = ic.name"
            >
              <component :is="ic.component" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- Title -->
        <div>
          <label class="block text-xs text-gray-500 mb-1">標題</label>
          <input v-model="card.title" type="text"
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-eco-green transition-all" />
        </div>

        <!-- Description -->
        <div>
          <label class="block text-xs text-gray-500 mb-1">說明</label>
          <textarea v-model="card.desc" rows="3"
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-eco-green transition-all resize-none" />
        </div>

        <!-- Items -->
        <div>
          <label class="block text-xs text-gray-500 mb-2">項目清單</label>
          <div class="space-y-2">
            <div v-for="(item, j) in card.items" :key="j" class="flex gap-2">
              <input
                v-model="card.items[j]"
                type="text"
                class="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-eco-green transition-all"
              />
              <button
                class="w-7 h-7 flex items-center justify-center text-red-400 hover:bg-red-400/10 rounded-lg transition-all flex-shrink-0"
                @click="card.items.splice(j, 1)"
              >
                <X class="w-3 h-3" />
              </button>
            </div>
            <button
              class="text-xs text-eco-green hover:underline flex items-center gap-1"
              @click="card.items.push('')"
            >
              <Plus class="w-3 h-3" /> 新增項目
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Save, Loader2, CheckCircle, X, Plus,
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, Trees, TreePine,
  Users, BarChart2, Target, Recycle, Globe, Building2, Landmark,
  Zap, Shield, Star, Award, Wind, Droplets, FlameKindling,
} from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '核心領域設定 | RRA 後台' })

const locales = [
  { code: 'zh-TW', name: '繁體中文' },
  { code: 'en',    name: 'English' },
  { code: 'ja',    name: '日本語' },
]

const activeLang = ref('zh-TW')

type Card = { icon: string; color: string; title: string; desc: string; items: string[] }
type LangData = { badge: string; title: string; desc: string; cards: Card[] }
type Content = Record<string, LangData>

const DEFAULTS: Content = {
  'zh-TW': {
    badge: '核心服務', title: '四大核心領域',
    desc: '整合永續發展、企業責任、環境治理與循環經濟，提供全方位的綠色解決方案',
    cards: [
      { icon: 'Sprout',     color: 'eco-green', title: '永續發展',   desc: '推動SDGs目標實踐，建立長期環境友善的商業模式與生活型態。',     items: ['綠色供應鏈管理', '生態城市規劃', '永續教育推廣'] },
      { icon: 'Heart',      color: 'blue',      title: '企業社會責任', desc: '協助企業建立CSR策略，平衡獲利與社會影響力，創造共享價值。',   items: ['利害關係人溝通', '社會影響力評估', '志工服務體系'] },
      { icon: 'TrendingUp', color: 'purple',    title: 'ESG治理',    desc: '提供專業ESG評估與諮詢，協助企業接軌國際永續標準與投資趨勢。', items: ['ESG報告撰寫', '永續評級優化', '風險管理架構'] },
      { icon: 'RefreshCw',  color: 'orange',    title: '循環利用',   desc: '打造零廢棄產業鏈，從設計源頭到終端處理，實現資源全循環。',     items: ['廢棄物資源化', '再製造技術', '共享經濟平台'] },
    ],
  },
  'en': {
    badge: 'Core Services', title: 'Four Core Areas',
    desc: 'Integrating sustainability, corporate responsibility, environmental governance and circular economy to provide comprehensive green solutions',
    cards: [
      { icon: 'Sprout',     color: 'eco-green', title: 'Sustainability',              desc: 'Advancing SDGs implementation and building long-term environmentally friendly business models.',    items: ['Green Supply Chain Management', 'Eco-City Planning', 'Sustainability Education'] },
      { icon: 'Heart',      color: 'blue',      title: 'Corporate Social Responsibility', desc: 'Helping enterprises build CSR strategies, balancing profit and social impact.',                  items: ['Stakeholder Engagement', 'Social Impact Assessment', 'Volunteer Service System'] },
      { icon: 'TrendingUp', color: 'purple',    title: 'ESG Governance',             desc: 'Providing professional ESG assessment and consulting to align enterprises with sustainability standards.', items: ['ESG Report Writing', 'Sustainability Rating Optimization', 'Risk Management Framework'] },
      { icon: 'RefreshCw',  color: 'orange',    title: 'Circular Economy',           desc: 'Building zero-waste industrial chains from design to end-of-life processing for complete resource circularity.', items: ['Waste Resourceization', 'Remanufacturing Technology', 'Sharing Economy Platform'] },
    ],
  },
  'ja': {
    badge: 'コアサービス', title: '四つのコア領域',
    desc: 'サステナビリティ、企業責任、環境ガバナンス、循環経済を統合し、包括的なグリーンソリューションを提供します',
    cards: [
      { icon: 'Sprout',     color: 'eco-green', title: '持続可能な開発',   desc: 'SDGs目標の実践を推進し、長期的に環境に優しいビジネスモデルを構築します。',          items: ['グリーンサプライチェーン管理', 'エコシティ計画', 'サステナビリティ教育推進'] },
      { icon: 'Heart',      color: 'blue',      title: '企業の社会的責任', desc: '企業のCSR戦略構築を支援し、利益と社会的影響のバランスを取り、共有価値を創造します。', items: ['ステークホルダーエンゲージメント', '社会的インパクト評価', 'ボランティアサービスシステム'] },
      { icon: 'TrendingUp', color: 'purple',    title: 'ESGガバナンス',   desc: '専門的なESG評価とコンサルティングを提供し、国際的なサステナビリティ基準に対応します。', items: ['ESGレポート作成', 'サステナビリティ格付け最適化', 'リスク管理フレームワーク'] },
      { icon: 'RefreshCw',  color: 'orange',    title: '循環型利用',      desc: '設計から廃棄処理まで、ゼロウェイスト産業チェーンを構築し、完全な資源循環を実現します。', items: ['廃棄物資源化', '再製造技術', 'シェアリングエコノミープラットフォーム'] },
    ],
  },
}

function deepClone<T>(v: T): T { return JSON.parse(JSON.stringify(v)) }

const content = ref<Content>(deepClone(DEFAULTS))

const current = computed(() => content.value[activeLang.value])

const colorOptions = [
  { value: 'eco-green', hex: '#10B981', label: '綠色' },
  { value: 'blue',      hex: '#3B82F6', label: '藍色' },
  { value: 'purple',    hex: '#8B5CF6', label: '紫色' },
  { value: 'orange',    hex: '#F97316', label: '橙色' },
  { value: 'red',       hex: '#EF4444', label: '紅色' },
  { value: 'teal',      hex: '#14B8A6', label: '青色' },
  { value: 'yellow',    hex: '#EAB308', label: '黃色' },
  { value: 'pink',      hex: '#EC4899', label: '粉色' },
  { value: 'indigo',    hex: '#6366F1', label: '靛色' },
  { value: 'cyan',      hex: '#06B6D4', label: '水藍' },
]

const iconOptions = [
  { name: 'Sprout',         component: Sprout },
  { name: 'Leaf',           component: Leaf },
  { name: 'Trees',          component: Trees },
  { name: 'TreePine',       component: TreePine },
  { name: 'Droplets',       component: Droplets },
  { name: 'Wind',           component: Wind },
  { name: 'FlameKindling',  component: FlameKindling },
  { name: 'Heart',          component: Heart },
  { name: 'Users',          component: Users },
  { name: 'Building2',      component: Building2 },
  { name: 'Landmark',       component: Landmark },
  { name: 'Globe',          component: Globe },
  { name: 'Shield',         component: Shield },
  { name: 'TrendingUp',     component: TrendingUp },
  { name: 'BarChart2',      component: BarChart2 },
  { name: 'Target',         component: Target },
  { name: 'Zap',            component: Zap },
  { name: 'RefreshCw',      component: RefreshCw },
  { name: 'Recycle',        component: Recycle },
  { name: 'Star',           component: Star },
  { name: 'Award',          component: Award },
]

const saving = ref(false)
const saved = ref(false)

onMounted(async () => {
  try {
    const data = await $fetch<Content | null>('/api/pillars-content')
    if (data) {
      // Merge: keep defaults for any missing locale/card
      for (const loc of locales) {
        if (data[loc.code]) {
          content.value[loc.code] = deepClone(data[loc.code])
        }
      }
    }
  } catch {}
})

async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/pillars-content', { method: 'PUT', body: content.value })
    saved.value = true
    setTimeout(() => { saved.value = false }, 3000)
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}
</script>
