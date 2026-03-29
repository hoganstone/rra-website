<template>
  <div class="space-y-6">
    <!-- Header Actions -->
    <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div>
        <p class="text-gray-400 text-sm">共 {{ totalCount }} 筆聯絡記錄</p>
      </div>
      <div class="flex gap-3 flex-wrap">
        <!-- Search -->
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            v-model="search"
            type="text"
            placeholder="搜尋姓名或信箱..."
            class="bg-gray-800 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-eco-green transition-all w-56"
          />
        </div>
        <!-- Status Filter -->
        <select
          v-model="statusFilter"
          class="bg-gray-800 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-eco-green"
        >
          <option value="">全部狀態</option>
          <option value="pending">待處理</option>
          <option value="replied">已回覆</option>
        </select>
        <!-- Export -->
        <button
          class="flex items-center gap-2 bg-gray-800 border border-white/10 rounded-xl px-4 py-2 text-sm text-gray-400 hover:text-white hover:border-white/30 transition-all"
          @click="exportCsv"
        >
          <Download class="w-4 h-4" />
          匯出
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/10">
              <th class="text-left text-gray-500 font-medium px-6 py-4">聯絡人</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4 hidden md:table-cell">組織類型</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4 hidden lg:table-cell">主題</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4">狀態</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4 hidden sm:table-cell">時間</th>
              <th class="text-right text-gray-500 font-medium px-6 py-4">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="loading">
              <td colspan="6" class="text-center py-12 text-gray-500">
                <Loader2 class="w-6 h-6 animate-spin mx-auto mb-2" />
                載入中...
              </td>
            </tr>
            <tr v-else-if="filteredContacts.length === 0">
              <td colspan="6" class="text-center py-12 text-gray-500">
                <Inbox class="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p>尚無符合條件的資料</p>
              </td>
            </tr>
            <tr
              v-for="contact in paginatedContacts"
              :key="contact.id"
              class="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <!-- Name + Email -->
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full bg-gradient-to-br from-eco-green/40 to-ocean-blue/40 flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                  >
                    {{ contact.name?.charAt(0) || '?' }}
                  </div>
                  <div>
                    <div class="font-medium text-white">{{ contact.name }}</div>
                    <div class="text-xs text-gray-500">{{ contact.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4 text-gray-400 hidden md:table-cell">
                {{ orgTypeLabel(contact.org_type) }}
              </td>
              <td class="px-4 py-4 hidden lg:table-cell">
                <span
                  v-if="contact.topic"
                  class="bg-eco-green/10 text-eco-green text-xs px-2 py-1 rounded-full"
                >
                  {{ contact.topic }}
                </span>
                <span v-else class="text-gray-600">—</span>
              </td>
              <td class="px-4 py-4">
                <span
                  class="text-xs px-2.5 py-1 rounded-full font-medium"
                  :class="
                    contact.status === 'pending'
                      ? 'bg-yellow-500/20 text-yellow-400'
                      : 'bg-eco-green/20 text-eco-green'
                  "
                >
                  {{ contact.status === 'pending' ? '待處理' : '已回覆' }}
                </span>
              </td>
              <td class="px-4 py-4 text-gray-500 text-xs hidden sm:table-cell">
                {{ formatDate(contact.created_at) }}
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button
                    class="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-all"
                    title="查看詳細"
                    @click="viewContact(contact)"
                  >
                    <Eye class="w-4 h-4" />
                  </button>
                  <button
                    v-if="contact.status === 'pending'"
                    class="text-gray-400 hover:text-eco-green p-1.5 rounded-lg hover:bg-eco-green/10 transition-all"
                    title="標記已回覆"
                    @click="markReplied(contact)"
                  >
                    <CheckCheck class="w-4 h-4" />
                  </button>
                  <button
                    class="text-gray-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                    title="刪除"
                    @click="deleteContact(contact.id)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="totalPages > 1"
        class="flex items-center justify-between px-6 py-4 border-t border-white/10"
      >
        <span class="text-sm text-gray-500">
          第 {{ page }} / {{ totalPages }} 頁
        </span>
        <div class="flex gap-2">
          <button
            :disabled="page === 1"
            class="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            @click="page--"
          >
            上一頁
          </button>
          <button
            :disabled="page === totalPages"
            class="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            @click="page++"
          >
            下一頁
          </button>
        </div>
      </div>
    </div>

    <!-- Detail Modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100">
        <div
          v-if="selectedContact"
          class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          @click.self="selectedContact = null"
        >
          <div class="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-white">聯絡詳情</h3>
              <button
                class="text-gray-400 hover:text-white"
                @click="selectedContact = null"
              >
                <X class="w-5 h-5" />
              </button>
            </div>
            <div class="space-y-4">
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <div class="text-xs text-gray-500 mb-1">姓名</div>
                  <div class="text-white font-medium">{{ selectedContact.name }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">電子郵件</div>
                  <div class="text-white">{{ selectedContact.email }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">組織類型</div>
                  <div class="text-white">{{ orgTypeLabel(selectedContact.org_type) }}</div>
                </div>
                <div>
                  <div class="text-xs text-gray-500 mb-1">主題</div>
                  <div class="text-white">{{ selectedContact.topic || '—' }}</div>
                </div>
              </div>
              <div>
                <div class="text-xs text-gray-500 mb-1">訊息內容</div>
                <div class="bg-white/5 rounded-xl p-4 text-gray-300 text-sm leading-relaxed">
                  {{ selectedContact.message }}
                </div>
              </div>
              <div class="text-xs text-gray-500">
                提交時間：{{ formatDate(selectedContact.created_at) }}
              </div>
            </div>
            <div class="flex gap-3 mt-6">
              <a
                :href="`mailto:${selectedContact.email}`"
                class="flex-1 bg-eco-green text-white py-2.5 rounded-xl text-sm font-bold text-center hover:bg-eco-dark transition-all flex items-center justify-center gap-2"
              >
                <Mail class="w-4 h-4" />
                發送回覆信
              </a>
              <button
                v-if="selectedContact.status === 'pending'"
                class="flex-1 border border-eco-green text-eco-green py-2.5 rounded-xl text-sm font-bold hover:bg-eco-green hover:text-white transition-all"
                @click="markReplied(selectedContact); selectedContact = null"
              >
                標記已回覆
              </button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {
  Search, Download, Loader2, Inbox, Eye, CheckCheck, Trash2, X, Mail,
} from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '聯絡表單 | RRA 後台' })

const supabase = useSupabaseClient()

const search = ref('')
const statusFilter = ref('')
const page = ref(1)
const perPage = 10
const loading = ref(true)
const contacts = ref<any[]>([])
const selectedContact = ref<any>(null)

const orgTypes: Record<string, string> = {
  enterprise: '企業',
  government: '政府機構',
  npo: '非營利組織',
  individual: '個人',
  academic: '學術機構',
}
function orgTypeLabel(val: string) { return orgTypes[val] || val || '—' }

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}

const filteredContacts = computed(() => {
  return contacts.value.filter((c) => {
    const matchSearch = !search.value ||
      c.name?.toLowerCase().includes(search.value.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.value.toLowerCase())
    const matchStatus = !statusFilter.value || c.status === statusFilter.value
    return matchSearch && matchStatus
  })
})

const totalCount = computed(() => filteredContacts.value.length)
const totalPages = computed(() => Math.ceil(totalCount.value / perPage))
const paginatedContacts = computed(() => {
  const start = (page.value - 1) * perPage
  return filteredContacts.value.slice(start, start + perPage)
})

function viewContact(contact: any) { selectedContact.value = contact }

async function markReplied(contact: any) {
  await supabase.from('contacts').update({ status: 'replied' }).eq('id', contact.id)
  contact.status = 'replied'
}

async function deleteContact(id: string) {
  if (!confirm('確定要刪除此聯絡記錄？')) return
  await supabase.from('contacts').delete().eq('id', id)
  contacts.value = contacts.value.filter((c) => c.id !== id)
}

function exportCsv() {
  const headers = ['姓名', '電子郵件', '組織類型', '主題', '訊息', '狀態', '時間']
  const rows = filteredContacts.value.map((c) => [
    c.name, c.email, orgTypeLabel(c.org_type), c.topic, c.message, c.status, formatDate(c.created_at),
  ])
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${v || ''}"`).join(',')).join('\n')
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `contacts_${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
}

onMounted(async () => {
  const { data } = await supabase
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false })
  contacts.value = data || []
  loading.value = false
})

watch([search, statusFilter], () => { page.value = 1 })
</script>
