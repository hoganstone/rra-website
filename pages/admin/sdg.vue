<template>
  <div class="space-y-6 max-w-4xl">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-bold text-white">SDGs 方塊設定</h2>
        <p class="text-gray-400 text-sm mt-1">調整首頁核心領域區塊中的 SDG 數字與背景顏色</p>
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

    <!-- Preview -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
      <h3 class="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">預覽</h3>
      <div class="grid grid-cols-4 md:grid-cols-8 gap-3">
        <div
          v-for="(block, i) in blocks"
          :key="i"
          class="aspect-square rounded-xl flex flex-col items-center justify-center p-2"
          :style="`background-color: ${block.color}`"
        >
          <span class="text-2xl font-black text-white leading-none">{{ block.no }}</span>
          <span class="text-[10px] text-white/80 text-center mt-1 leading-tight">SDG</span>
        </div>
      </div>
    </div>

    <!-- Editor -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
      <h3 class="text-sm font-bold text-gray-400 mb-4 uppercase tracking-wider">編輯</h3>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div
          v-for="(block, i) in blocks"
          :key="i"
          class="bg-gray-800 rounded-xl p-4 space-y-3"
        >
          <div class="text-xs text-gray-400 font-bold">方塊 {{ i + 1 }}</div>

          <!-- Color picker -->
          <div class="flex items-center gap-3">
            <input
              v-model="block.color"
              type="color"
              class="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent p-0"
            />
            <input
              v-model="block.color"
              type="text"
              maxlength="7"
              class="flex-1 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-eco-green"
              placeholder="#000000"
            />
          </div>

          <!-- SDG Number -->
          <div>
            <label class="text-xs text-gray-500 mb-1 block">SDG 編號</label>
            <input
              v-model.number="block.no"
              type="number"
              min="1"
              max="17"
              class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-eco-green"
            />
          </div>
        </div>
      </div>

      <!-- Add / Remove -->
      <div class="flex gap-3 mt-4">
        <button
          v-if="blocks.length < 17"
          class="text-xs text-eco-green border border-eco-green/30 px-3 py-1.5 rounded-lg hover:bg-eco-green/10 transition-all flex items-center gap-1"
          @click="addBlock"
        >
          <Plus class="w-3 h-3" /> 新增方塊
        </button>
        <button
          v-if="blocks.length > 1"
          class="text-xs text-red-400 border border-red-400/30 px-3 py-1.5 rounded-lg hover:bg-red-400/10 transition-all flex items-center gap-1"
          @click="removeBlock"
        >
          <Minus class="w-3 h-3" /> 移除最後一個
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Save, Loader2, CheckCircle, Plus, Minus } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'SDGs 設定 | RRA 後台' })

const blocks = ref<{ no: number; color: string }[]>([])
const saving = ref(false)
const saved = ref(false)

const DEFAULT_BLOCKS = [
  { no: 7,  color: '#FCC30B' },
  { no: 9,  color: '#F36D25' },
  { no: 11, color: '#F99D26' },
  { no: 12, color: '#CF8D2A' },
  { no: 13, color: '#3F7E44' },
  { no: 14, color: '#0A97D9' },
  { no: 15, color: '#56C02B' },
  { no: 17, color: '#19486A' },
]

onMounted(async () => {
  try {
    const data = await $fetch<{ no: number; color: string }[]>('/api/sdg-settings')
    blocks.value = data.map(b => ({ ...b }))
  } catch {
    blocks.value = DEFAULT_BLOCKS.map(b => ({ ...b }))
  }
})

function addBlock() {
  blocks.value.push({ no: 1, color: '#888888' })
}

function removeBlock() {
  blocks.value.pop()
}

async function save() {
  saving.value = true
  try {
    await $fetch('/api/admin/sdg-settings', { method: 'PUT', body: blocks.value })
    saved.value = true
    setTimeout(() => { saved.value = false }, 3000)
  } catch (e) {
    console.error(e)
  } finally {
    saving.value = false
  }
}
</script>
