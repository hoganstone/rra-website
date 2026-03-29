<template>
  <section class="py-24 bg-gray-900 text-white relative overflow-hidden">
    <!-- Background grid -->
    <div
      class="absolute inset-0 opacity-20 pointer-events-none"
      style="
        background-image: radial-gradient(
          circle at 2px 2px,
          rgba(255, 255, 255, 0.15) 1px,
          transparent 0
        );
        background-size: 40px 40px;
      "
    />
    <!-- Glow effects -->
    <div
      class="absolute top-0 left-1/4 w-96 h-96 bg-eco-green opacity-10 rounded-full blur-3xl pointer-events-none"
    />
    <div
      class="absolute bottom-0 right-1/4 w-96 h-96 bg-ocean-blue opacity-10 rounded-full blur-3xl pointer-events-none"
    />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="grid lg:grid-cols-2 gap-16 items-center">
        <!-- Left: Calculator -->
        <div class="scroll-reveal">
          <div
            class="inline-flex items-center gap-2 px-4 py-1 bg-eco-green/20 text-eco-green rounded-full text-sm font-bold mb-4"
          >
            <Zap class="w-4 h-4" />
            {{ t('carbon.badge') }}
          </div>
          <h2 class="text-4xl md:text-5xl font-bold mb-6">
            {{ t('carbon.title1') }}<br />
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-eco-green to-blue-400"
              >{{ t('carbon.title2') }}</span
            >
          </h2>
          <p class="text-gray-300 text-lg mb-8 leading-relaxed">
            {{ t('carbon.desc') }}
          </p>

          <!-- Interactive Calculator -->
          <div class="bg-white/5 backdrop-blur-lg rounded-2xl p-6 border border-white/10">
            <h3 class="text-xl font-bold mb-6 flex items-center gap-2">
              <Calculator class="w-5 h-5 text-eco-green" />
              {{ t('carbon.calc_title') }}
            </h3>

            <div class="space-y-6">
              <!-- Employee slider -->
              <div>
                <div class="flex justify-between items-center mb-2">
                  <label class="text-sm text-gray-400">{{ t('carbon.employees_label') }}</label>
                  <span class="text-eco-green font-bold text-sm">{{ employees.toLocaleString() }} {{ t('carbon.employees_unit') }}</span>
                </div>
                <input
                  v-model.number="employees"
                  type="range"
                  min="10"
                  max="10000"
                  step="10"
                  class="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-eco-green"
                />
                <div class="flex justify-between text-xs text-gray-500 mt-1">
                  <span>10</span>
                  <span>10,000</span>
                </div>
              </div>

              <!-- Industry selector -->
              <div>
                <label class="text-sm text-gray-400 block mb-2">{{ t('carbon.industry_label') }}</label>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    v-for="ind in industries"
                    :key="ind.id"
                    class="px-3 py-2 rounded-lg text-xs font-medium transition-all"
                    :class="
                      selectedIndustry === ind.id
                        ? 'bg-eco-green text-white'
                        : 'bg-white/10 text-gray-400 hover:bg-white/20'
                    "
                    @click="selectedIndustry = ind.id"
                  >
                    {{ ind.label }}
                  </button>
                </div>
              </div>

              <!-- Result -->
              <div class="bg-eco-green/20 rounded-xl p-5 border border-eco-green/30">
                <div class="text-sm text-gray-300 mb-1">{{ t('carbon.result_label') }}</div>
                <div class="text-4xl font-black text-eco-green mb-2">
                  {{ carbonSaved.toLocaleString() }}
                  <span class="text-lg font-normal">{{ t('carbon.result_unit') }}</span>
                </div>
                <div class="flex items-center gap-4 text-sm text-gray-400">
                  <div class="flex items-center gap-1">
                    <TreePine class="w-4 h-4 text-eco-green" />
                    {{ t('carbon.trees_label') }}
                    <span class="text-white font-bold mx-1">{{ treesNeeded.toLocaleString() }}</span>
                    {{ t('carbon.trees_unit') }}
                  </div>
                </div>
                <div class="mt-3 pt-3 border-t border-white/10 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div class="text-gray-500 text-xs">{{ t('carbon.cost_label') }}</div>
                    <div class="text-white font-bold">NT$ {{ costSaving.toLocaleString() }}</div>
                  </div>
                  <div>
                    <div class="text-gray-500 text-xs">{{ t('carbon.carbon_fee_label') }}</div>
                    <div class="text-white font-bold">NT$ {{ carbonFee.toLocaleString() }}</div>
                  </div>
                </div>
              </div>

              <button
                class="w-full bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all flex items-center justify-center gap-2"
                @click="showContactModal = true"
              >
                <FileCheck class="w-5 h-5" />
                {{ t('carbon.cta') }}
              </button>
            </div>
          </div>
        </div>

        <!-- Right: Metrics Grid -->
        <div class="relative scroll-reveal">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-4 mt-8">
              <div
                class="bg-gradient-to-br from-eco-green to-teal-600 rounded-2xl p-6 transform hover:scale-105 transition-transform cursor-default"
              >
                <SunMedium class="w-8 h-8 mb-3 opacity-80" />
                <div class="text-2xl font-bold">45%</div>
                <div class="text-sm opacity-90">{{ t('carbon.renewable') }}</div>
              </div>
              <div class="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/20">
                <Factory class="w-8 h-8 mb-3 text-blue-400" />
                <div class="text-2xl font-bold">200+</div>
                <div class="text-sm text-gray-300">{{ t('carbon.companies') }}</div>
              </div>
            </div>
            <div class="space-y-4">
              <div class="bg-white/10 backdrop-blur rounded-2xl p-6 border border-white/20">
                <Leaf class="w-8 h-8 mb-3 text-eco-green" />
                <div class="text-2xl font-bold">30%</div>
                <div class="text-sm text-gray-300">{{ t('carbon.avg_reduction') }}</div>
              </div>
              <div
                class="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 transform hover:scale-105 transition-transform cursor-default"
              >
                <Coins class="w-8 h-8 mb-3 opacity-80" />
                <div class="text-2xl font-bold">$2M</div>
                <div class="text-sm opacity-90">{{ t('carbon.carbon_trade') }}</div>
              </div>
            </div>
          </div>

          <!-- Net Zero Timeline -->
          <div class="mt-6 bg-white/5 backdrop-blur rounded-2xl p-5 border border-white/10">
            <h4 class="text-sm font-bold text-eco-green mb-4">{{ t('carbon.timeline_title') }}</h4>
            <div class="space-y-3">
              <div v-for="step in netZeroSteps" :key="step.year" class="flex items-center gap-3">
                <div class="text-xs font-bold text-gray-400 w-10">{{ step.year }}</div>
                <div class="flex-1 bg-white/10 rounded-full h-2">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-eco-green to-ocean-blue transition-all duration-1000"
                    :style="`width: ${step.progress}%`"
                  />
                </div>
                <div class="text-xs text-gray-300">{{ step.label }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  Zap,
  Calculator,
  TreePine,
  FileCheck,
  SunMedium,
  Factory,
  Leaf,
  Coins,
} from 'lucide-vue-next'

const { t } = useI18n()

const employees = ref(500)
const selectedIndustry = ref('manufacturing')

const industries = computed(() => [
  { id: 'manufacturing', label: t('carbon.industries.manufacturing'), factor: 0.3 },
  { id: 'service',       label: t('carbon.industries.service'),       factor: 0.18 },
  { id: 'retail',        label: t('carbon.industries.retail'),        factor: 0.22 },
  { id: 'logistics',     label: t('carbon.industries.logistics'),     factor: 0.28 },
  { id: 'tech',          label: t('carbon.industries.tech'),          factor: 0.15 },
  { id: 'finance',       label: t('carbon.industries.finance'),       factor: 0.12 },
])

const industryFactor = computed(
  () => industries.value.find((i) => i.id === selectedIndustry.value)?.factor || 0.25
)

const carbonSaved = computed(() => Math.floor(employees.value * industryFactor.value))
const treesNeeded = computed(() => Math.floor(carbonSaved.value * 45))
const costSaving = computed(() => Math.floor(carbonSaved.value * 800))
const carbonFee = computed(() => Math.floor(carbonSaved.value * 300))

const showContactModal = ref(false)

const netZeroSteps = computed(() => [
  { year: '2025', progress: 20,  label: t('carbon.timeline.2025') },
  { year: '2030', progress: 50,  label: t('carbon.timeline.2030') },
  { year: '2040', progress: 80,  label: t('carbon.timeline.2040') },
  { year: '2050', progress: 100, label: t('carbon.timeline.2050') },
])
</script>
