<template>
  <section id="pillars" class="py-24 bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-16 scroll-reveal">
        <div class="badge-eco mx-auto mb-4">{{ sectionBadge }}</div>
        <h2 class="section-title text-gray-900 mb-4">{{ sectionTitle }}</h2>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">
          {{ sectionDesc }}
        </p>
      </div>

      <!-- Cards -->
      <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
        <div
          v-for="(pillar, i) in pillars"
          :key="pillar.key"
          class="group bg-white rounded-2xl p-8 shadow-lg card-hover scroll-reveal"
          :class="`border-t-4 border-${pillar.color}-500`"
          :style="`transition-delay: ${i * 100}ms`"
        >
          <div
            class="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform"
            :class="`bg-${pillar.color}-500/10 text-${pillar.color}-500`"
          >
            <component :is="pillar.icon" class="w-8 h-8" />
          </div>
          <h3 class="text-2xl font-bold text-gray-900 mb-3">{{ pillar.title }}</h3>
          <p class="text-gray-600 mb-4 text-sm leading-relaxed">{{ pillar.desc }}</p>
          <ul class="space-y-2">
            <li
              v-for="item in pillar.items"
              :key="item"
              class="flex items-center gap-2 text-sm text-gray-500"
            >
              <ChevronRight class="w-4 h-4 flex-shrink-0" :class="`text-${pillar.color}-500`" />
              {{ item }}
            </li>
          </ul>
        </div>
      </div>

      <!-- SDG Goals Banner -->
      <div class="mt-16 scroll-reveal">
        <div class="bg-gradient-to-r from-eco-dark to-gray-800 rounded-2xl p-8 text-white">
          <div class="text-center mb-8">
            <h3 class="text-2xl font-bold mb-2">{{ t('pillars.sdg_title') }}</h3>
            <p class="text-gray-300">{{ t('pillars.sdg_desc') }}</p>
          </div>
          <div class="grid grid-cols-4 md:grid-cols-8 gap-3">
            <div
              v-for="sdg in sdgs"
              :key="sdg.no"
              class="aspect-square rounded-xl flex flex-col items-center justify-center p-2 cursor-pointer hover:scale-110 transition-transform"
              :style="`background-color: ${sdg.color}`"
            >
              <span class="text-3xl font-black text-white leading-none">{{ sdg.no }}</span>
              <span class="text-[11px] text-white/90 text-center mt-1 leading-tight font-medium">{{
                sdg.label
              }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  Sprout, Heart, TrendingUp, RefreshCw, ChevronRight,
  Leaf, Trees, TreePine, Users, BarChart2, Target,
  Recycle, Globe, Building2, Landmark, Zap, Shield,
  Star, Award, Wind, Droplets, FlameKindling,
} from 'lucide-vue-next'

const { t, tm, locale } = useI18n()

const ICON_MAP: Record<string, Component> = {
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, Trees, TreePine,
  Users, BarChart2, Target, Recycle, Globe, Building2, Landmark,
  Zap, Shield, Star, Award, Wind, Droplets, FlameKindling,
}

// ── SDG settings ──────────────────────────────────────────────
const SDG_DEFAULTS = [
  { no: 7,  color: '#FCC30B' }, { no: 9,  color: '#F36D25' },
  { no: 11, color: '#F99D26' }, { no: 12, color: '#CF8D2A' },
  { no: 13, color: '#3F7E44' }, { no: 14, color: '#0A97D9' },
  { no: 15, color: '#56C02B' }, { no: 17, color: '#19486A' },
]
const sdgConfig = ref<{ no: number; color: string }[]>(SDG_DEFAULTS)

const sdgs = computed(() => {
  const labels = tm('pillars.sdg_labels') as string[]
  return sdgConfig.value.map((s, i) => ({ no: s.no, label: labels[i] ?? '', color: s.color }))
})

// ── Pillars content ───────────────────────────────────────────
type CardData = { icon: string; color: string; title: string; desc: string; items: string[] }
type LangData  = { badge: string; title: string; desc: string; cards: CardData[] }
type ContentDB = Record<string, LangData>

const dbContent = ref<ContentDB | null>(null)

const sectionBadge = computed(() => dbContent.value?.[locale.value]?.badge  ?? t('pillars.badge'))
const sectionTitle = computed(() => dbContent.value?.[locale.value]?.title  ?? t('pillars.title'))
const sectionDesc  = computed(() => dbContent.value?.[locale.value]?.desc   ?? t('pillars.desc'))

const pillars = computed(() => {
  const cards = dbContent.value?.[locale.value]?.cards
  if (cards?.length) {
    return cards.map((c, i) => ({
      key:   `card-${i}`,
      icon:  ICON_MAP[c.icon] ?? Sprout,
      color: c.color,
      title: c.title,
      desc:  c.desc,
      items: c.items,
    }))
  }
  // fallback to locale files
  return [
    { key: 'sustainability', icon: Sprout,     color: 'eco-green', title: t('pillars.sustainability.title'), desc: t('pillars.sustainability.desc'), items: tm('pillars.sustainability.items') as string[] },
    { key: 'csr',            icon: Heart,      color: 'blue',      title: t('pillars.csr.title'),           desc: t('pillars.csr.desc'),           items: tm('pillars.csr.items') as string[] },
    { key: 'esg',            icon: TrendingUp, color: 'purple',    title: t('pillars.esg.title'),           desc: t('pillars.esg.desc'),           items: tm('pillars.esg.items') as string[] },
    { key: 'circular',       icon: RefreshCw,  color: 'orange',    title: t('pillars.circular.title'),      desc: t('pillars.circular.desc'),      items: tm('pillars.circular.items') as string[] },
  ]
})

const { data: sdgData }     = await useFetch<{ no: number; color: string }[]>('/api/sdg-settings',    { default: () => SDG_DEFAULTS })
const { data: pillarsData } = await useFetch<ContentDB | null>('/api/pillars-content', { default: () => null })

watchEffect(() => {
  if (Array.isArray(sdgData.value) && sdgData.value.length) sdgConfig.value = sdgData.value
  if (pillarsData.value) dbContent.value = pillarsData.value
})
</script>
