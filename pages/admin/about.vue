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
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs text-gray-500 mb-1">主標題（第一行）</label>
          <input v-model="form[activeLang].title1" type="text" class="admin-input" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">主標題（第二行，綠色）</label>
          <input v-model="form[activeLang].title2" type="text" class="admin-input" />
        </div>
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">描述段落一</label>
        <textarea v-model="form[activeLang].desc1" rows="3" class="admin-input resize-none" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">描述段落二</label>
        <textarea v-model="form[activeLang].desc2" rows="3" class="admin-input resize-none" />
      </div>
    </div>

    <!-- Certifications -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">認證標章（每行一項）</h3>
      <textarea
        :value="form[activeLang].certifications.join('\n')"
        rows="4"
        class="admin-input resize-none"
        @input="form[activeLang].certifications = ($event.target as HTMLTextAreaElement).value.split('\n').filter(s => s.trim())"
      />
    </div>

    <!-- Timeline -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">發展里程碑</h3>
        <button
          class="flex items-center gap-1 text-xs text-eco-green hover:text-eco-dark transition-colors px-3 py-1.5 bg-eco-green/10 rounded-lg"
          @click="addTimelineItem"
        >
          <Plus class="w-3 h-3" />
          新增
        </button>
      </div>
      <div class="space-y-3">
        <div
          v-for="(item, i) in form[activeLang].timeline"
          :key="i"
          class="flex items-start gap-3 bg-white/5 rounded-xl p-3"
        >
          <input
            v-model="item.year"
            type="text"
            class="admin-input w-24 flex-shrink-0"
            placeholder="2025"
          />
          <input
            v-model="item.desc"
            type="text"
            class="admin-input flex-1"
            placeholder="里程碑描述"
          />
          <button
            class="p-2 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all flex-shrink-0"
            @click="form[activeLang].timeline.splice(i, 1)"
          >
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <!-- Image & Overlay -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">主圖設定</h3>
      <div>
        <label class="block text-xs text-gray-500 mb-1">圖片 URL</label>
        <input v-model="form[activeLang].image_url" type="url" class="admin-input" placeholder="https://..." />
      </div>
      <div v-if="form[activeLang].image_url" class="rounded-xl overflow-hidden h-32">
        <img :src="form[activeLang].image_url" class="w-full h-full object-cover" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-1">圖片上顯示的年份（如 2015 Est.）</label>
        <input v-model="form[activeLang].established_year" type="text" class="admin-input w-32" placeholder="2015" />
      </div>
    </div>

    <!-- Award Card -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">浮動獎項卡片</h3>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs text-gray-500 mb-1">標題</label>
          <input v-model="form[activeLang].award_title" type="text" class="admin-input" />
        </div>
        <div>
          <label class="block text-xs text-gray-500 mb-1">副標題</label>
          <input v-model="form[activeLang].award_sub" type="text" class="admin-input" />
        </div>
      </div>
    </div>

    <!-- SDG Card -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6 space-y-4">
      <h3 class="text-sm font-semibold text-gray-400 uppercase tracking-wider">浮動 SDG 卡片</h3>
      <div>
        <label class="block text-xs text-gray-500 mb-1">標題文字</label>
        <input v-model="form[activeLang].sdg_title" type="text" class="admin-input" />
      </div>
      <div>
        <label class="block text-xs text-gray-500 mb-2">顯示的 SDG 編號（點選切換）</label>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="n in SDG_ALL"
            :key="n"
            class="w-9 h-9 rounded-lg text-sm font-bold transition-all"
            :class="form[activeLang].sdg_numbers.includes(n)
              ? 'bg-eco-green text-white'
              : 'bg-white/5 text-gray-400 hover:bg-white/10'"
            @click="toggleSdg(n)"
          >
            {{ n }}
          </button>
        </div>
        <p class="text-xs text-gray-500 mt-2">已選：{{ form[activeLang].sdg_numbers.sort((a,b)=>a-b).join(', ') }}</p>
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
import { Plus, Trash2 } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '關於協會 | RRA 後台' })

const LANGS = [
  { code: 'zh-TW', label: '繁體中文' },
  { code: 'en',    label: 'English'  },
  { code: 'ja',    label: '日本語'   },
]

const SDG_ALL = Array.from({ length: 17 }, (_, i) => i + 1)

type TimelineItem = { year: string; desc: string }
type LangData = {
  badge: string; title1: string; title2: string
  desc1: string; desc2: string
  certifications: string[]
  timeline: TimelineItem[]
  image_url: string; established_year: string
  award_title: string; award_sub: string
  sdg_title: string; sdg_numbers: number[]
}
type FormData = Record<string, LangData>

const DEFAULTS: FormData = {
  'zh-TW': {
    badge: '關於協會', title1: '連結產業與環境的', title2: '永續橋樑',
    desc1: '資源再生協會(RRA)成立於2015年，是亞太地區領先的永續發展非營利組織。我們致力於推動企業落實CSR與ESG策略，透過技術創新與產業合作，建立完整的循環經濟生態系。',
    desc2: '我們相信，透過資源的高效再利用與產業鏈的協同合作，能夠在經濟發展與環境保護之間找到最佳平衡點，為下一代創造更美好的生活環境。',
    certifications: ['ISO 14001認證', '聯合國夥伴關係', 'GRI 準則'],
    timeline: [
      { year: '2015', desc: '協會成立，設立三大推動小組' },
      { year: '2018', desc: '獲得聯合國永續發展夥伴認證' },
      { year: '2021', desc: '啟動淨零碳排路徑圖計畫' },
      { year: '2024', desc: '完成500家企業ESG輔導里程碑' },
    ],
    image_url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=80',
    established_year: '2015',
    award_title: '年度最佳', award_sub: '永續組織獎',
    sdg_title: 'SDGs 對齊', sdg_numbers: [7, 11, 12, 13, 17],
  },
  'en': {
    badge: 'About Us', title1: 'The Sustainable Bridge', title2: 'Between Industry & Environment',
    desc1: 'Resource Regeneration Association (RRA), founded in 2015, is a leading non-profit organization for sustainable development in the Asia-Pacific region. We are committed to helping enterprises implement CSR and ESG strategies through technological innovation and industrial cooperation.',
    desc2: 'We believe that through the efficient reuse of resources and collaborative industrial chains, we can find the optimal balance between economic development and environmental protection, creating a better living environment for future generations.',
    certifications: ['ISO 14001 Certified', 'UN Partnership', 'GRI Standards'],
    timeline: [
      { year: '2015', desc: 'Association founded with three working groups' },
      { year: '2018', desc: 'Received UN Sustainable Development Partnership certification' },
      { year: '2021', desc: 'Launched Net-Zero Carbon Roadmap program' },
      { year: '2024', desc: 'Completed ESG consulting milestone for 500 enterprises' },
    ],
    image_url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=80',
    established_year: '2015',
    award_title: 'Best Annual', award_sub: 'Sustainability Organization',
    sdg_title: 'SDGs Aligned', sdg_numbers: [7, 11, 12, 13, 17],
  },
  'ja': {
    badge: '協会について', title1: '産業と環境をつなぐ', title2: 'サステナビリティの橋',
    desc1: '資源再生協会（RRA）は2015年に設立され、アジア太平洋地域をリードする持続可能な開発のための非営利組織です。技術革新と産業協力を通じて、企業がCSRとESG戦略を実践できるよう支援しています。',
    desc2: '私たちは、資源の効率的な再利用と産業チェーンの協力により、経済発展と環境保護の最適なバランスを見出し、次世代のためより良い生活環境を創造できると信じています。',
    certifications: ['ISO 14001 認証', '国連パートナーシップ', 'GRI 基準'],
    timeline: [
      { year: '2015', desc: '協会設立、3つの推進グループを設置' },
      { year: '2018', desc: '国連持続可能な開発パートナー認証を取得' },
      { year: '2021', desc: 'ネットゼロカーボンロードマッププログラムを開始' },
      { year: '2024', desc: '500社のESGコンサルティングマイルストーンを達成' },
    ],
    image_url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=80',
    established_year: '2015',
    award_title: '年間最優秀', award_sub: '持続可能性組織賞',
    sdg_title: 'SDGs 対応', sdg_numbers: [7, 11, 12, 13, 17],
  },
}

const activeLang = ref('zh-TW')
const saving = ref(false)
const form = ref<FormData>(JSON.parse(JSON.stringify(DEFAULTS)))

function addTimelineItem() {
  form.value[activeLang.value].timeline.push({ year: '', desc: '' })
}

function toggleSdg(n: number) {
  const nums = form.value[activeLang.value].sdg_numbers
  const idx = nums.indexOf(n)
  if (idx === -1) nums.push(n)
  else nums.splice(idx, 1)
}

const { data: dbData } = await useFetch<FormData | null>('/api/about-content', { default: () => null })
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
    await $fetch('/api/admin/about-content', { method: 'PUT', body: form.value })
    alert('已儲存！')
  } catch {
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
