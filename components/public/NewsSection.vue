<template>
  <section id="news" class="py-24 bg-gray-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Header -->
      <div class="text-center mb-16 scroll-reveal">
        <div class="badge-eco mx-auto mb-4">{{ t('news.badge') }}</div>
        <h2 class="section-title text-gray-900 mb-4">{{ t('news.title') }}</h2>
        <p class="text-xl text-gray-600 max-w-2xl mx-auto">{{ t('news.desc') }}</p>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div v-for="i in 3" :key="i" class="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
          <div class="h-48 bg-gray-200" />
          <div class="p-6 space-y-3">
            <div class="h-3 bg-gray-200 rounded w-1/3" />
            <div class="h-5 bg-gray-200 rounded w-3/4" />
            <div class="h-3 bg-gray-200 rounded w-full" />
            <div class="h-3 bg-gray-200 rounded w-2/3" />
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div v-else-if="articles.length === 0" class="text-center py-16 text-gray-400">
        <Newspaper class="w-12 h-12 mx-auto mb-3 opacity-40" />
        <p>{{ t('news.no_articles') }}</p>
      </div>

      <!-- Cards -->
      <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <article
          v-for="(article, i) in articles"
          :key="article.id"
          class="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group scroll-reveal card-hover"
          :style="`transition-delay: ${i * 80}ms`"
          @click="openArticle(article)"
        >
          <!-- Cover -->
          <div class="relative h-48 overflow-hidden">
            <img
              v-if="article.cover_url"
              :src="article.cover_url"
              :alt="article.title"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div
              v-else
              class="w-full h-full bg-gradient-to-br from-eco-dark to-eco-green flex items-center justify-center"
            >
              <Leaf class="w-12 h-12 text-white/40" />
            </div>
            <!-- Tags -->
            <div v-if="article.tags?.length" class="absolute top-3 left-3 flex flex-wrap gap-1">
              <span
                v-for="tag in article.tags.slice(0, 2)"
                :key="tag"
                class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/40 text-white backdrop-blur-sm"
              >{{ tag }}</span>
            </div>
          </div>

          <!-- Body -->
          <div class="p-6">
            <div class="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
              <Calendar class="w-3 h-3" />
              {{ t('news.published_at') }}: {{ formatDate(article.created_at) }}
            </div>
            <h3 class="font-bold text-gray-900 text-lg mb-2 line-clamp-2 group-hover:text-eco-green transition-colors">
              {{ article.title }}
            </h3>
            <p class="text-gray-500 text-sm line-clamp-3 mb-4">{{ article.excerpt }}</p>
            <span class="text-eco-green text-sm font-semibold flex items-center gap-1">
              {{ t('news.read_more') }}
              <ArrowRight class="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </article>
      </div>
    </div>

    <!-- Article Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div
          v-if="selected"
          class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          @click.self="selected = null"
        >
          <div class="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <!-- Cover -->
            <div class="relative h-56">
              <img
                v-if="selected.cover_url"
                :src="selected.cover_url"
                :alt="selected.title"
                class="w-full h-full object-cover"
              />
              <div
                v-else
                class="w-full h-full bg-gradient-to-br from-eco-dark to-eco-green flex items-center justify-center"
              >
                <Leaf class="w-16 h-16 text-white/30" />
              </div>
              <button
                class="absolute top-4 right-4 w-9 h-9 bg-black/50 hover:bg-black/70 text-white rounded-full flex items-center justify-center transition-all"
                @click="selected = null"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- Content -->
            <div class="p-8">
              <!-- Tags -->
              <div v-if="selected.tags?.length" class="flex flex-wrap gap-2 mb-4">
                <span
                  v-for="tag in selected.tags"
                  :key="tag"
                  class="text-xs font-medium px-3 py-1 rounded-full bg-eco-green/10 text-eco-green"
                >{{ tag }}</span>
              </div>
              <div class="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
                <Calendar class="w-3 h-3" />
                {{ t('news.published_at') }}: {{ formatDate(selected.created_at) }}
              </div>
              <h2 class="text-2xl font-bold text-gray-900 mb-4">{{ selected.title }}</h2>
              <div class="text-gray-600 leading-relaxed whitespace-pre-wrap">{{ selected.content }}</div>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import { Newspaper, Leaf, Calendar, ArrowRight, X } from 'lucide-vue-next'

const { t, locale } = useI18n()

type Article = {
  id: string
  title: string
  excerpt: string
  content: string
  cover_url: string | null
  tags: string[] | null
  created_at: string
}

const selected = ref<Article | null>(null)

const { data, pending: loading } = await useFetch<Article[]>('/api/articles', {
  default: () => [],
})

const articles = computed(() => data.value ?? [])

function formatDate(d: string) {
  const loc = locale.value === 'ja' ? 'ja-JP' : locale.value === 'en' ? 'en-US' : 'zh-TW'
  return new Date(d).toLocaleDateString(loc, { year: 'numeric', month: 'long', day: 'numeric' })
}

function openArticle(article: Article) {
  selected.value = article
}
</script>
