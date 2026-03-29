<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <p class="text-gray-400 text-sm">共 {{ articles.length }} 篇文章</p>
      <button
        class="flex items-center gap-2 bg-eco-green text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-eco-dark transition-all"
        @click="openEditor(null)"
      >
        <PlusCircle class="w-4 h-4" />
        新增文章
      </button>
    </div>

    <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-if="loading" v-for="i in 6" :key="i" class="h-48 bg-gray-900 rounded-2xl animate-pulse border border-white/10" />
      <div v-else-if="articles.length === 0" class="col-span-3 text-center py-16 text-gray-500">
        <FileText class="w-12 h-12 mx-auto mb-3 opacity-40" />
        <p>尚無文章，點擊「新增文章」開始建立</p>
      </div>
      <div
        v-for="article in articles"
        :key="article.id"
        class="bg-gray-900 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all"
      >
        <div class="flex items-start justify-between gap-3 mb-3">
          <span
            class="text-xs px-2 py-1 rounded-full"
            :class="article.published ? 'bg-eco-green/20 text-eco-green' : 'bg-gray-500/20 text-gray-400'"
          >
            {{ article.published ? '已發布' : '草稿' }}
          </span>
          <div class="flex gap-1">
            <button class="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10" @click="openEditor(article)">
              <Edit3 class="w-4 h-4" />
            </button>
            <button class="text-gray-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10" @click="deleteArticle(article.id)">
              <Trash2 class="w-4 h-4" />
            </button>
          </div>
        </div>
        <h4 class="font-bold text-white mb-2 line-clamp-2">{{ article.title }}</h4>
        <p class="text-gray-500 text-xs line-clamp-2 mb-3">{{ article.excerpt }}</p>
        <div class="flex items-center gap-2 text-xs text-gray-600">
          <Calendar class="w-3 h-3" />
          {{ formatDate(article.created_at) }}
        </div>
      </div>
    </div>

    <!-- Editor Modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100">
        <div v-if="editorOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="editorOpen = false">
          <div class="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-white">{{ editingArticle ? '編輯文章' : '新增文章' }}</h3>
              <button class="text-gray-400 hover:text-white" @click="editorOpen = false"><X class="w-5 h-5" /></button>
            </div>
            <form class="space-y-4" @submit.prevent="saveArticle">
              <div>
                <label class="block text-sm text-gray-400 mb-1">標題 *</label>
                <input v-model="articleForm.title" type="text" required class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">摘要</label>
                <input v-model="articleForm.excerpt" type="text" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">封面圖片 URL</label>
                <input v-model="articleForm.cover_url" type="url" placeholder="https://..." class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">標籤（逗號分隔）</label>
                <input v-model="tagsInput" type="text" placeholder="ESG, 永續發展, 減碳" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">內容 *</label>
                <textarea v-model="articleForm.content" rows="8" required class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all resize-none" />
              </div>
              <div class="flex items-center gap-3">
                <label class="text-sm text-gray-400">發布狀態</label>
                <button
                  type="button"
                  class="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-all"
                  :class="articleForm.published ? 'bg-eco-green/20 text-eco-green' : 'bg-white/10 text-gray-400'"
                  @click="articleForm.published = !articleForm.published"
                >
                  <component :is="articleForm.published ? ToggleRight : ToggleLeft" class="w-4 h-4" />
                  {{ articleForm.published ? '已發布' : '草稿' }}
                </button>
              </div>
              <div class="flex gap-3 pt-2">
                <button type="submit" :disabled="saving" class="flex-1 bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50">
                  {{ saving ? '儲存中...' : '儲存文章' }}
                </button>
                <button type="button" class="px-6 py-3 border border-white/20 text-gray-400 rounded-xl hover:border-white/40 hover:text-white transition-all" @click="editorOpen = false">
                  取消
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { PlusCircle, FileText, Edit3, Trash2, Calendar, X, ToggleLeft, ToggleRight } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '文章管理 | RRA 後台' })

const supabase = useSupabaseClient()
const loading = ref(true)
const articles = ref<any[]>([])
const editorOpen = ref(false)
const editingArticle = ref<any>(null)
const saving = ref(false)

const articleForm = reactive({ title: '', excerpt: '', content: '', cover_url: '', published: false })
const tagsInput = ref('')

function formatDate(d: string) { return new Date(d).toLocaleDateString('zh-TW') }

function openEditor(article: any) {
  editingArticle.value = article
  if (article) {
    Object.assign(articleForm, { title: article.title, excerpt: article.excerpt, content: article.content, cover_url: article.cover_url ?? '', published: article.published })
    tagsInput.value = (article.tags ?? []).join(', ')
  } else {
    Object.assign(articleForm, { title: '', excerpt: '', content: '', cover_url: '', published: false })
    tagsInput.value = ''
  }
  editorOpen.value = true
}

async function saveArticle() {
  saving.value = true
  const tags = tagsInput.value.split(',').map((s: string) => s.trim()).filter(Boolean)
  const payload = { ...articleForm, tags: tags.length ? tags : null }
  try {
    if (editingArticle.value) {
      const data = await $fetch(`/api/admin/articles/${editingArticle.value.id}`, { method: 'PUT', body: payload })
      const idx = articles.value.findIndex((a: any) => a.id === editingArticle.value.id)
      if (idx !== -1) articles.value[idx] = data
    } else {
      const data = await $fetch('/api/admin/articles', { method: 'POST', body: payload })
      articles.value.unshift(data)
    }
    editorOpen.value = false
  } catch (e) { console.error(e) }
  saving.value = false
}

async function deleteArticle(id: string) {
  if (!confirm('確定刪除此文章？')) return
  try {
    await $fetch(`/api/admin/articles/${id}`, { method: 'DELETE' })
    articles.value = articles.value.filter((a: any) => a.id !== id)
  } catch (e) { console.error(e) }
}

onMounted(async () => {
  try {
    articles.value = await $fetch<any[]>('/api/admin/articles-list')
  } catch {}
  loading.value = false
})
</script>
