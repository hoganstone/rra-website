<template>
  <section id="about" class="py-24 bg-white relative overflow-hidden">
    <div class="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-eco-light/30 to-transparent pointer-events-none" />

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div class="grid md:grid-cols-2 gap-16 items-center">
        <!-- Text Content -->
        <div class="scroll-reveal">
          <div class="badge-eco mb-4">{{ sectionBadge }}</div>
          <h2 class="section-title text-gray-900 mb-6 leading-tight">
            {{ sectionTitle1 }}<br />
            <span class="text-eco-green">{{ sectionTitle2 }}</span>
          </h2>
          <p class="text-lg text-gray-600 mb-6 leading-relaxed">{{ sectionDesc1 }}</p>
          <p class="text-lg text-gray-600 mb-8 leading-relaxed">{{ sectionDesc2 }}</p>

          <div class="flex flex-wrap gap-4">
            <div v-for="cert in certifications" :key="cert" class="flex items-center gap-2 text-gray-700">
              <CheckCircle class="w-5 h-5 text-eco-green flex-shrink-0" />
              <span class="font-medium">{{ cert }}</span>
            </div>
          </div>

          <!-- Timeline -->
          <div class="mt-10 space-y-4">
            <div v-for="item in timeline" :key="item.year" class="flex items-start gap-4">
              <div class="w-16 h-8 bg-eco-green/10 rounded-lg flex items-center justify-center text-eco-green text-sm font-bold flex-shrink-0">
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
              :src="imageUrl"
              alt="Sustainable Development"
              class="w-full h-[500px] object-cover"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
              <div class="text-white">
                <div class="text-3xl font-bold mb-1">{{ establishedYear }}</div>
                <div class="text-sm opacity-90">Est.</div>
              </div>
            </div>
          </div>

          <!-- Floating Award Card -->
          <div class="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl flex items-center gap-3 animate-float">
            <div class="w-12 h-12 bg-eco-green/20 rounded-full flex items-center justify-center text-eco-green">
              <Award class="w-6 h-6" />
            </div>
            <div>
              <div class="font-bold text-gray-900">{{ awardTitle }}</div>
              <div class="text-sm text-gray-500">{{ awardSub }}</div>
            </div>
          </div>

          <!-- Floating SDG Card -->
          <div class="absolute -top-4 -right-4 bg-eco-dark text-white p-3 rounded-xl shadow-xl animate-float" style="animation-delay: 1s">
            <div class="text-xs text-eco-green font-bold mb-1">{{ sdgTitle }}</div>
            <div class="flex gap-1">
              <span
                v-for="n in sdgNumbers"
                :key="n"
                class="w-6 h-6 bg-eco-green/20 rounded text-xs flex items-center justify-center"
              >{{ n }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CheckCircle, Award } from 'lucide-vue-next'

const { t, locale } = useI18n()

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

const dbContent = ref<Record<string, LangData> | null>(null)
const lang = computed(() => dbContent.value?.[locale.value])

const sectionBadge    = computed(() => lang.value?.badge           ?? t('about.badge'))
const sectionTitle1   = computed(() => lang.value?.title1          ?? t('about.title1'))
const sectionTitle2   = computed(() => lang.value?.title2          ?? t('about.title2'))
const sectionDesc1    = computed(() => lang.value?.desc1           ?? t('about.desc1'))
const sectionDesc2    = computed(() => lang.value?.desc2           ?? t('about.desc2'))
const imageUrl        = computed(() => lang.value?.image_url       ?? 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop&q=80')
const establishedYear = computed(() => lang.value?.established_year ?? '2015')
const awardTitle      = computed(() => lang.value?.award_title     ?? t('about.award_title'))
const awardSub        = computed(() => lang.value?.award_sub       ?? t('about.award_sub'))
const sdgTitle        = computed(() => lang.value?.sdg_title       ?? t('about.sdg_title'))
const sdgNumbers      = computed(() => lang.value?.sdg_numbers     ?? [7, 11, 12, 13, 17])

const certifications = computed(() =>
  lang.value?.certifications ?? [t('about.cert1'), t('about.cert2'), t('about.cert3')]
)

const timeline = computed(() =>
  lang.value?.timeline ?? [
    { year: '2015', desc: t('about.timeline.2015') },
    { year: '2018', desc: t('about.timeline.2018') },
    { year: '2021', desc: t('about.timeline.2021') },
    { year: '2024', desc: t('about.timeline.2024') },
  ]
)

const { data: aboutData } = await useFetch<Record<string, LangData> | null>('/api/about-content', { default: () => null })
watchEffect(() => { if (aboutData.value) dbContent.value = aboutData.value })
</script>
