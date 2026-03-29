<template>
  <section id="impact" class="py-24 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-16 scroll-reveal">
        <div class="badge-eco mx-auto mb-4">{{ sectionBadge }}</div>
        <h2 class="section-title text-gray-900 mb-4">{{ sectionTitle }}</h2>
        <p class="text-xl text-gray-600">{{ sectionDesc }}</p>
      </div>

      <!-- Impact Stats -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
        <div
          v-for="(stat, i) in impactStats"
          :key="stat.key"
          class="text-center p-6 rounded-2xl scroll-reveal"
          :class="THEME_MAP[stat.theme]?.bg ?? 'bg-blue-50'"
          :style="`transition-delay: ${i * 100}ms`"
        >
          <component
            :is="ICON_MAP[stat.icon] ?? Waves"
            class="w-8 h-8 mx-auto mb-3"
            :class="THEME_MAP[stat.theme]?.iconColor ?? 'text-blue-500'"
          />
          <div class="text-3xl font-black" :class="THEME_MAP[stat.theme]?.textColor ?? 'text-blue-600'">
            {{ stat.value }}
          </div>
          <div class="text-sm text-gray-600 mt-1">{{ stat.label }}</div>
        </div>
      </div>

      <!-- Image Cards -->
      <div class="grid md:grid-cols-3 gap-8 mb-16">
        <div
          v-for="(project, i) in projects"
          :key="project.title"
          class="relative rounded-2xl overflow-hidden group cursor-pointer scroll-reveal"
          :style="`transition-delay: ${i * 100}ms`"
        >
          <img
            :src="project.image"
            :alt="project.title"
            class="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div
            class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-6"
          >
            <div class="text-eco-green font-bold mb-1 text-sm">{{ project.category }}</div>
            <h3 class="text-2xl font-bold text-white mb-2">{{ project.title }}</h3>
            <p class="text-gray-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              {{ project.desc }}
            </p>
          </div>
        </div>
      </div>

      <!-- Partners -->
      <div class="bg-gray-50 rounded-2xl p-10 scroll-reveal">
        <div class="text-center mb-8">
          <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ partnersTitle }}</h3>
          <p class="text-gray-500">{{ partnersDesc }}</p>
        </div>
        <div class="flex flex-wrap justify-center items-center gap-8 md:gap-16">
          <div
            v-for="partner in partners"
            :key="partner.name"
            class="flex items-center gap-2 text-gray-400 hover:text-gray-600 transition-colors cursor-default"
          >
            <Building2 class="w-5 h-5" />
            <span class="text-xl font-bold">{{ partner.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { Waves, Trees, Recycle, Zap, Building2, Factory, Landmark, ShoppingBag, Truck,
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, TreePine, Users, BarChart2, Target,
  Globe, Wind, Droplets, FlameKindling, Star, Award, Shield } from 'lucide-vue-next'

const { t, locale } = useI18n()

const ICON_MAP: Record<string, Component> = {
  Waves, Trees, Recycle, Zap, Building2, Factory, Landmark, ShoppingBag, Truck,
  Sprout, Heart, TrendingUp, RefreshCw, Leaf, TreePine, Users, BarChart2, Target,
  Globe, Wind, Droplets, FlameKindling, Star, Award, Shield,
}

const THEME_MAP: Record<string, { bg: string; iconColor: string; textColor: string }> = {
  blue:   { bg: 'bg-blue-50',   iconColor: 'text-blue-500',   textColor: 'text-blue-600'   },
  green:  { bg: 'bg-eco-light', iconColor: 'text-eco-green',  textColor: 'text-eco-dark'   },
  orange: { bg: 'bg-orange-50', iconColor: 'text-orange-500', textColor: 'text-orange-600' },
  purple: { bg: 'bg-purple-50', iconColor: 'text-purple-500', textColor: 'text-purple-600' },
  teal:   { bg: 'bg-teal-50',   iconColor: 'text-teal-500',   textColor: 'text-teal-600'   },
  red:    { bg: 'bg-red-50',    iconColor: 'text-red-500',    textColor: 'text-red-600'     },
}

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

const dbContent = ref<Record<string, LangData> | null>(null)

const lang = computed(() => dbContent.value?.[locale.value])

const sectionBadge  = computed(() => lang.value?.badge          ?? t('impact.badge'))
const sectionTitle  = computed(() => lang.value?.title          ?? t('impact.title'))
const sectionDesc   = computed(() => lang.value?.desc           ?? t('impact.desc'))
const partnersTitle = computed(() => lang.value?.partners_title ?? t('impact.partners_title'))
const partnersDesc  = computed(() => lang.value?.partners_desc  ?? t('impact.partners_desc'))
const partners      = computed(() => lang.value?.partners ?? [
  { name: 'TechCorp' }, { name: 'GreenMfg' }, { name: 'EcoBank' },
  { name: 'RetailPlus' }, { name: 'LogiGreen' },
])

const impactStats = computed(() => {
  const stats = lang.value?.stats
  if (stats?.length) {
    return stats.map((s, i) => ({ key: `stat-${i}`, ...s }))
  }
  return [
    { key: 'ocean',   value: '50+',  label: t('impact.ocean'),   icon: 'Waves',   theme: 'blue'   },
    { key: 'trees',   value: '100K', label: t('impact.trees'),   icon: 'Trees',   theme: 'green'  },
    { key: 'recycle', value: '85%',  label: t('impact.recycle'), icon: 'Recycle', theme: 'orange' },
    { key: 'carbon',  value: '1.2M', label: t('impact.carbon'),  icon: 'Zap',     theme: 'purple' },
  ]
})

const projects = computed(() => {
  const p = lang.value?.projects
  if (p?.length) return p
  return [
    { image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=600&auto=format&fit=crop&q=80', category: t('impact.project1.cat'), title: t('impact.project1.title'), desc: t('impact.project1.desc') },
    { image: 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=600&auto=format&fit=crop&q=80', category: t('impact.project2.cat'), title: t('impact.project2.title'), desc: t('impact.project2.desc') },
    { image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?w=600&auto=format&fit=crop&q=80',  category: t('impact.project3.cat'), title: t('impact.project3.title'), desc: t('impact.project3.desc') },
  ]
})

const { data: impactData } = await useFetch<Record<string, LangData> | null>('/api/impact-content', { default: () => null })

watchEffect(() => {
  if (impactData.value) dbContent.value = impactData.value
})
</script>
