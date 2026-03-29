<template>
  <section id="action" class="py-24 bg-gradient-to-br from-eco-light to-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center mb-16 scroll-reveal">
        <div class="badge-eco mx-auto mb-4">{{ sectionBadge }}</div>
        <h2 class="section-title text-gray-900 mb-4">{{ sectionTitle }}</h2>
        <p class="text-xl text-gray-600">{{ sectionDesc }}</p>
      </div>

      <div class="grid md:grid-cols-3 gap-8 items-start">
        <div
          v-for="(plan, i) in plans"
          :key="plan.key"
          class="bg-white rounded-2xl shadow-xl overflow-hidden scroll-reveal"
          :class="plan.featured ? 'md:-translate-y-4 ring-2 ring-eco-green' : ''"
          :style="`transition-delay: ${i * 100}ms`"
        >
          <!-- Top accent -->
          <div class="h-2" :class="THEME_MAP[plan.theme]?.gradient ?? THEME_MAP.blue.gradient" />

          <div class="p-8">
            <!-- Featured Badge -->
            <div
              v-if="plan.featured && plan.popularLabel"
              class="inline-block bg-eco-green text-white text-xs font-bold px-3 py-1 rounded-full mb-4"
            >
              {{ plan.popularLabel }}
            </div>

            <div
              class="w-14 h-14 rounded-xl flex items-center justify-center text-2xl mb-6"
              :class="THEME_MAP[plan.theme]?.iconBg ?? THEME_MAP.blue.iconBg"
            >
              <component :is="ICON_MAP[plan.icon] ?? Building2" class="w-7 h-7" :class="THEME_MAP[plan.theme]?.iconColor ?? THEME_MAP.blue.iconColor" />
            </div>

            <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ plan.title }}</h3>
            <p class="text-gray-500 text-sm mb-6">{{ plan.subtitle }}</p>

            <!-- Price -->
            <div class="mb-6">
              <span class="text-3xl font-black text-gray-900">{{ plan.price }}</span>
              <span v-if="plan.priceUnit" class="text-gray-500 text-sm ml-1">{{ plan.priceUnit }}</span>
            </div>

            <!-- Features -->
            <ul class="space-y-3 mb-8">
              <li
                v-for="feature in plan.features"
                :key="feature"
                class="flex items-start gap-3 text-gray-600 text-sm"
              >
                <Check class="w-4 h-4 mt-0.5 flex-shrink-0" :class="THEME_MAP[plan.theme]?.checkColor ?? THEME_MAP.blue.checkColor" />
                {{ feature }}
              </li>
            </ul>

            <!-- CTA -->
            <button
              class="w-full py-3 rounded-xl font-bold text-sm transition-all"
              :class="plan.featured
                ? 'bg-eco-green text-white hover:bg-eco-dark shadow-lg shadow-eco-green/30'
                : THEME_MAP[plan.theme]?.btnClass ?? THEME_MAP.blue.btnClass"
              @click="openJoinModal(plan)"
            >
              {{ plan.cta }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Join Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="joinModal"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          @click.self="joinModal = false"
        >
          <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-2xl font-bold text-gray-900">{{ t('action.modal.title') }} {{ selectedPlan?.title }}</h3>
              <button class="text-gray-400 hover:text-gray-600" @click="joinModal = false">
                <X class="w-5 h-5" />
              </button>
            </div>
            <form class="space-y-4" @submit.prevent="submitJoin">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('action.modal.name_label') }}</label>
                <input v-model="joinForm.name" type="text" required class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none" :placeholder="t('action.modal.name_placeholder')" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('action.modal.email_label') }}</label>
                <input v-model="joinForm.email" type="email" required class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none" placeholder="your@email.com" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('action.modal.phone_label') }}</label>
                <input v-model="joinForm.phone" type="tel" class="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none" placeholder="0912-345-678" />
              </div>
              <button type="submit" :disabled="submitting" class="w-full bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                <Loader2 v-if="submitting" class="w-4 h-4 animate-spin" />
                {{ submitting ? t('action.modal.submitting') : t('action.modal.submit') }}
              </button>
            </form>
            <div v-if="joinSuccess" class="mt-4 p-4 bg-eco-light rounded-xl text-eco-dark text-sm text-center font-medium">
              {{ t('action.modal.success') }}
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import {
  Building2, User, Landmark, Star, Briefcase, Heart, Globe, Users,
  Leaf, Zap, Shield, Award, Target, TrendingUp, Recycle, TreePine,
  GraduationCap, Factory, Truck, ShoppingBag, Check, X, Loader2,
} from 'lucide-vue-next'

const { t, tm, locale } = useI18n()

const ICON_MAP: Record<string, Component> = {
  Building2, User, Landmark, Star, Briefcase, Heart, Globe, Users,
  Leaf, Zap, Shield, Award, Target, TrendingUp, Recycle, TreePine,
  GraduationCap, Factory, Truck, ShoppingBag,
}

const THEME_MAP: Record<string, {
  gradient: string; iconBg: string; iconColor: string
  checkColor: string; btnClass: string
}> = {
  blue: {
    gradient:   'bg-gradient-to-r from-blue-500 to-blue-600',
    iconBg:     'bg-blue-100',
    iconColor:  'text-blue-600',
    checkColor: 'text-blue-500',
    btnClass:   'border-2 border-blue-500 text-blue-600 hover:bg-blue-500 hover:text-white',
  },
  green: {
    gradient:   'bg-gradient-to-r from-eco-green to-teal-500',
    iconBg:     'bg-eco-green/10',
    iconColor:  'text-eco-green',
    checkColor: 'text-eco-green',
    btnClass:   'border-2 border-eco-green text-eco-green hover:bg-eco-green hover:text-white',
  },
  purple: {
    gradient:   'bg-gradient-to-r from-purple-500 to-pink-500',
    iconBg:     'bg-purple-100',
    iconColor:  'text-purple-600',
    checkColor: 'text-purple-500',
    btnClass:   'border-2 border-purple-500 text-purple-600 hover:bg-purple-500 hover:text-white',
  },
  orange: {
    gradient:   'bg-gradient-to-r from-orange-500 to-amber-500',
    iconBg:     'bg-orange-100',
    iconColor:  'text-orange-600',
    checkColor: 'text-orange-500',
    btnClass:   'border-2 border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white',
  },
  teal: {
    gradient:   'bg-gradient-to-r from-teal-500 to-cyan-500',
    iconBg:     'bg-teal-100',
    iconColor:  'text-teal-600',
    checkColor: 'text-teal-500',
    btnClass:   'border-2 border-teal-500 text-teal-600 hover:bg-teal-500 hover:text-white',
  },
  pink: {
    gradient:   'bg-gradient-to-r from-pink-500 to-rose-500',
    iconBg:     'bg-pink-100',
    iconColor:  'text-pink-600',
    checkColor: 'text-pink-500',
    btnClass:   'border-2 border-pink-500 text-pink-600 hover:bg-pink-500 hover:text-white',
  },
}

type PlanData = {
  title: string; subtitle: string; price: string; priceUnit: string
  features: string[]; cta: string; featured: boolean
  icon: string; theme: string; popularLabel: string
}
type LangData = { badge: string; title: string; desc: string; plans: PlanData[] }

const dbContent = ref<Record<string, LangData> | null>(null)
const lang = computed(() => dbContent.value?.[locale.value])

const sectionBadge = computed(() => lang.value?.badge ?? t('action.badge'))
const sectionTitle = computed(() => lang.value?.title ?? t('action.title'))
const sectionDesc  = computed(() => lang.value?.desc  ?? t('action.desc'))

const plans = computed(() => {
  const dbPlans = lang.value?.plans
  if (dbPlans?.length) {
    return dbPlans.map((p, i) => ({ key: `plan-${i}`, ...p }))
  }
  // locale fallback
  return [
    { key: 'enterprise', title: t('action.enterprise.title'), subtitle: t('action.enterprise.subtitle'),
      icon: 'Building2', theme: 'blue', featured: false, popularLabel: '',
      price: t('action.enterprise.price'), priceUnit: '',
      features: tm('action.enterprise.features') as string[], cta: t('action.enterprise.cta') },
    { key: 'individual', title: t('action.individual.title'), subtitle: t('action.individual.subtitle'),
      icon: 'User', theme: 'green', featured: true, popularLabel: t('action.individual.popular'),
      price: t('action.individual.price'), priceUnit: t('action.individual.price_unit'),
      features: tm('action.individual.features') as string[], cta: t('action.individual.cta') },
    { key: 'government', title: t('action.government.title'), subtitle: t('action.government.subtitle'),
      icon: 'Landmark', theme: 'purple', featured: false, popularLabel: '',
      price: t('action.government.price'), priceUnit: '',
      features: tm('action.government.features') as string[], cta: t('action.government.cta') },
  ]
})

const { data: actionData } = await useFetch<Record<string, LangData> | null>('/api/action-content', { default: () => null })
watchEffect(() => { if (actionData.value) dbContent.value = actionData.value })

// Modal
const joinModal = ref(false)
const selectedPlan = ref<(typeof plans.value)[0] | null>(null)
const submitting = ref(false)
const joinSuccess = ref(false)
const joinForm = reactive({ name: '', email: '', phone: '' })

function openJoinModal(plan: (typeof plans.value)[0]) {
  selectedPlan.value = plan
  Object.assign(joinForm, { name: '', email: '', phone: '' })
  joinSuccess.value = false
  joinModal.value = true
}

async function submitJoin() {
  submitting.value = true
  try {
    await $fetch('/api/join', { method: 'POST', body: { ...joinForm, memberType: selectedPlan.value?.title } })
    joinSuccess.value = true
    setTimeout(() => { joinModal.value = false }, 3000)
  } catch (e) { console.error(e) }
  finally { submitting.value = false }
}
</script>
