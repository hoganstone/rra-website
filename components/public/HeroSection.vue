<template>
  <section
    id="home"
    class="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-gray-900 via-eco-dark to-gray-900"
  >
    <!-- Animated Background -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        class="absolute top-20 left-10 w-72 h-72 bg-eco-green opacity-20 rounded-full blur-3xl animate-float"
      />
      <div
        class="absolute bottom-20 right-10 w-96 h-96 bg-ocean-blue opacity-20 rounded-full blur-3xl animate-float"
        style="animation-delay: 2s"
      />
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/10 rounded-full animate-spin-slow"
      />
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/5 rounded-full animate-spin-slow"
        style="animation-direction: reverse"
      />
      <!-- Dot grid -->
      <div
        class="absolute inset-0 opacity-10"
        style="
          background-image: radial-gradient(
            circle at 2px 2px,
            rgba(255, 255, 255, 0.4) 1px,
            transparent 0
          );
          background-size: 40px 40px;
        "
      />
    </div>

    <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
      <!-- Badge -->
      <div
        class="inline-flex items-center gap-2 mb-6 px-4 py-2 rounded-full glass-effect text-eco-green text-sm font-semibold tracking-wider uppercase animate-pulse-slow"
      >
        <Leaf class="w-4 h-4" />
        {{ t('hero.badge') }}
      </div>

      <!-- Headline -->
      <h1 class="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
        {{ t('hero.title1') }}<br />
        <span class="text-gradient">{{ t('hero.title2') }}</span>
      </h1>
      <p class="text-xl md:text-2xl text-gray-300 mb-10 max-w-3xl mx-auto leading-relaxed">
        {{ t('hero.desc') }}
      </p>

      <!-- CTA Buttons -->
      <div class="flex flex-col sm:flex-row gap-4 justify-center items-center">
        <a
          href="#pillars"
          class="group bg-eco-green text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-eco-dark transition-all transform hover:scale-105 flex items-center shadow-lg shadow-eco-green/30"
        >
          {{ t('hero.cta_explore') }}
          <ArrowRight class="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
        </a>
        <a
          href="#about"
          class="glass-effect text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-white/20 transition-all flex items-center gap-2"
        >
          <PlayCircle class="w-5 h-5" />
          {{ t('hero.cta_learn') }}
        </a>
      </div>

      <!-- Stats -->
      <div class="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
        <div v-for="stat in stats" :key="stat.key" ref="statRefs" class="text-center">
          <div class="text-3xl md:text-4xl font-bold text-white tabular-nums">
            {{ stat.display }}
          </div>
          <div class="text-gray-400 text-sm mt-1">{{ stat.label }}</div>
        </div>
      </div>
    </div>

    <!-- Scroll Indicator -->
    <div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-white/50">
      <ChevronDown class="w-8 h-8" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { Leaf, ArrowRight, PlayCircle, ChevronDown } from 'lucide-vue-next'

const { t } = useI18n()

const statRefs = ref<Element[]>([])

const statValues = reactive([
  { key: 'companies', target: 500, value: 0, suffix: '+' },
  { key: 'carbon',    target: 120, value: 0, suffix: '' },
  { key: 'projects',  target: 85,  value: 0, suffix: '+' },
  { key: 'events',    target: 1000, value: 0, suffix: '+' },
])

const statsAnimated = ref(false)

const stats = computed(() => [
  { key: 'companies', display: statValues[0].value + statValues[0].suffix, label: t('hero.stat_companies') },
  { key: 'carbon',    display: statValues[1].value + statValues[1].suffix, label: t('hero.stat_carbon') },
  { key: 'projects',  display: statValues[2].value + statValues[2].suffix, label: t('hero.stat_projects') },
  { key: 'events',    display: statValues[3].value + statValues[3].suffix, label: t('hero.stat_events') },
])

function animateStat(stat: (typeof statValues)[0]) {
  const duration = 1800
  const startTime = performance.now()
  function update(now: number) {
    const progress = Math.min((now - startTime) / duration, 1)
    const eased = 1 - Math.pow(1 - progress, 3)
    stat.value = Math.floor(stat.target * eased)
    if (progress < 1) requestAnimationFrame(update)
    else stat.value = stat.target
  }
  requestAnimationFrame(update)
}

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && !statsAnimated.value) {
        statsAnimated.value = true
        statValues.forEach((s) => animateStat(s))
      }
    },
    { threshold: 0.3 }
  )
  const heroStats = document.querySelector('#home .grid')
  if (heroStats) observer.observe(heroStats)
})
</script>
