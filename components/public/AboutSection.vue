<template>
  <section id="about" class="py-24 bg-white relative overflow-hidden">
    <div class="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-eco-light/30 to-transparent pointer-events-none" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="grid md:grid-cols-2 gap-16 items-center">
        <!-- Text Content -->
        <div class="scroll-reveal">
          <div class="badge-eco mb-4">{{ t('about.badge') }}</div>
          <h2 class="section-title text-gray-900 mb-6 leading-tight">
            {{ t('about.title1') }}<br />
            <span class="text-eco-green">{{ t('about.title2') }}</span>
          </h2>
          <p class="text-lg text-gray-600 mb-6 leading-relaxed">
            {{ t('about.desc1') }}
          </p>
          <p class="text-lg text-gray-600 mb-8 leading-relaxed">
            {{ t('about.desc2') }}
          </p>

          <div class="flex flex-wrap gap-4">
            <div
              v-for="cert in certifications"
              :key="cert"
              class="flex items-center gap-2 text-gray-700"
            >
              <CheckCircle class="w-5 h-5 text-eco-green flex-shrink-0" />
              <span class="font-medium">{{ cert }}</span>
            </div>
          </div>

          <!-- Timeline -->
          <div class="mt-10 space-y-4">
            <div
              v-for="item in timeline"
              :key="item.year"
              class="flex items-start gap-4"
            >
              <div
                class="w-16 h-8 bg-eco-green/10 rounded-lg flex items-center justify-center text-eco-green text-sm font-bold flex-shrink-0"
              >
                {{ item.year }}
              </div>
              <p class="text-gray-600 text-sm pt-1">{{ item.desc }}</p>
            </div>
          </div>
        </div>

        <!-- Image -->
        <div class="relative scroll-reveal">
          <div class="relative rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=80"
              alt="Sustainable Development"
              class="w-full h-[500px] object-cover"
            />
            <div
              class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8"
            >
              <div class="text-white">
                <div class="text-3xl font-bold mb-1">2015</div>
                <div class="text-sm opacity-90">Est.</div>
              </div>
            </div>
          </div>

          <!-- Floating Award Card -->
          <div
            class="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3 animate-float"
          >
            <div
              class="w-12 h-12 bg-eco-green/20 rounded-full flex items-center justify-center text-eco-green"
            >
              <Award class="w-6 h-6" />
            </div>
            <div>
              <div class="font-bold text-gray-900">{{ t('about.award_title') }}</div>
              <div class="text-sm text-gray-500">{{ t('about.award_sub') }}</div>
            </div>
          </div>

          <!-- Floating SDG Card -->
          <div
            class="absolute -top-4 -right-4 bg-eco-dark text-white p-3 rounded-xl shadow-xl animate-float"
            style="animation-delay: 1s"
          >
            <div class="text-xs text-eco-green font-bold mb-1">{{ t('about.sdg_title') }}</div>
            <div class="flex gap-1">
              <span
                v-for="n in [7, 11, 12, 13, 17]"
                :key="n"
                class="w-6 h-6 bg-eco-green/20 rounded text-xs flex items-center justify-center"
              >
                {{ n }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CheckCircle, Award } from 'lucide-vue-next'

const { t } = useI18n()

const certifications = computed(() => [
  t('about.cert1'),
  t('about.cert2'),
  t('about.cert3'),
])

const timeline = computed(() => [
  { year: '2015', desc: t('about.timeline.2015') },
  { year: '2018', desc: t('about.timeline.2018') },
  { year: '2021', desc: t('about.timeline.2021') },
  { year: '2024', desc: t('about.timeline.2024') },
])
</script>
