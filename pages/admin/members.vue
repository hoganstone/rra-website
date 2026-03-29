<template>
  <div class="space-y-6">
    <!-- Summary Cards -->
    <div class="grid grid-cols-3 gap-4">
      <div
        v-for="type in memberTypeSummary"
        :key="type.label"
        class="bg-gray-900 border border-white/10 rounded-2xl p-5"
      >
        <div class="text-2xl font-black text-white mb-1">{{ type.count }}</div>
        <div class="text-sm text-gray-400">{{ type.label }}</div>
        <div class="mt-3 h-1 rounded-full" :class="type.color" />
      </div>
    </div>

    <!-- Filter Bar -->
    <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div class="flex gap-3 flex-wrap">
        <div class="relative">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            v-model="search"
            type="text"
            placeholder="搜尋會員..."
            class="bg-gray-800 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-eco-green transition-all w-52"
          />
        </div>
        <select
          v-model="typeFilter"
          class="bg-gray-800 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-eco-green"
        >
          <option value="">全部類型</option>
          <option value="企業會員">企業會員</option>
          <option value="個人會員">個人會員</option>
          <option value="政府機構">政府機構</option>
        </select>
      </div>
      <button
        class="flex items-center gap-2 bg-eco-green text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-eco-dark transition-all"
        @click="showAddModal = true"
      >
        <UserPlus class="w-4 h-4" />
        新增會員
      </button>
    </div>

    <!-- Members Table -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/10">
              <th class="text-left text-gray-500 font-medium px-6 py-4">會員</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4">類型</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4 hidden md:table-cell">電話</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4 hidden lg:table-cell">加入日期</th>
              <th class="text-left text-gray-500 font-medium px-4 py-4">狀態</th>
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
            <tr v-else-if="paginatedMembers.length === 0">
              <td colspan="6" class="text-center py-12 text-gray-500">
                <Users class="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p>尚無會員資料</p>
              </td>
            </tr>
            <tr
              v-for="member in paginatedMembers"
              :key="member.id"
              class="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                    :class="memberTypeBg(member.member_type)"
                  >
                    {{ member.name?.charAt(0) || '?' }}
                  </div>
                  <div>
                    <div class="font-medium text-white">{{ member.name }}</div>
                    <div class="text-xs text-gray-500">{{ member.email }}</div>
                  </div>
                </div>
              </td>
              <td class="px-4 py-4">
                <span
                  class="text-xs px-2.5 py-1 rounded-full font-medium"
                  :class="memberTypeBadge(member.member_type)"
                >
                  {{ member.member_type }}
                </span>
              </td>
              <td class="px-4 py-4 text-gray-400 hidden md:table-cell">
                {{ member.phone || '—' }}
              </td>
              <td class="px-4 py-4 text-gray-500 text-xs hidden lg:table-cell">
                {{ formatDate(member.created_at) }}
              </td>
              <td class="px-4 py-4">
                <span
                  class="text-xs px-2.5 py-1 rounded-full font-medium"
                  :class="member.status === 'active' ? 'bg-eco-green/20 text-eco-green' : 'bg-gray-500/20 text-gray-400'"
                >
                  {{ member.status === 'active' ? '有效' : '停用' }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-2">
                  <button
                    class="text-gray-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-all"
                    @click="toggleStatus(member)"
                  >
                    <ToggleLeft v-if="member.status !== 'active'" class="w-4 h-4" />
                    <ToggleRight v-else class="w-4 h-4 text-eco-green" />
                  </button>
                  <button
                    class="text-gray-400 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-all"
                    @click="deleteMember(member.id)"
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
      <div v-if="totalPages > 1" class="flex items-center justify-between px-6 py-4 border-t border-white/10">
        <span class="text-sm text-gray-500">第 {{ page }} / {{ totalPages }} 頁，共 {{ filteredMembers.length }} 筆</span>
        <div class="flex gap-2">
          <button :disabled="page === 1" class="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 text-gray-400 hover:text-white hover:bg-white/10 transition-all" @click="page--">上一頁</button>
          <button :disabled="page === totalPages" class="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 text-gray-400 hover:text-white hover:bg-white/10 transition-all" @click="page++">下一頁</button>
        </div>
      </div>
    </div>

    <!-- Add Member Modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100">
        <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="showAddModal = false">
          <div class="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-white">新增會員</h3>
              <button class="text-gray-400 hover:text-white" @click="showAddModal = false"><X class="w-5 h-5" /></button>
            </div>
            <form class="space-y-4" @submit.prevent="addMember">
              <div>
                <label class="block text-sm text-gray-400 mb-1">姓名 *</label>
                <input v-model="newMember.name" type="text" required class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">電子郵件 *</label>
                <input v-model="newMember.email" type="email" required class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">電話</label>
                <input v-model="newMember.phone" type="tel" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all" />
              </div>
              <div>
                <label class="block text-sm text-gray-400 mb-1">會員類型</label>
                <select v-model="newMember.member_type" class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green">
                  <option value="個人會員">個人會員</option>
                  <option value="企業會員">企業會員</option>
                  <option value="政府機構">政府機構</option>
                </select>
              </div>
              <button type="submit" :disabled="addingMember" class="w-full bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2">
                <Loader2 v-if="addingMember" class="w-4 h-4 animate-spin" />
                {{ addingMember ? '新增中...' : '確認新增' }}
              </button>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { Search, UserPlus, Loader2, Users, ToggleLeft, ToggleRight, Trash2, X } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '會員管理 | RRA 後台' })

const supabase = useSupabaseClient()
const loading = ref(true)
const members = ref<any[]>([])
const search = ref('')
const typeFilter = ref('')
const page = ref(1)
const perPage = 12
const showAddModal = ref(false)
const addingMember = ref(false)

const newMember = reactive({ name: '', email: '', phone: '', member_type: '個人會員' })

function formatDate(d: string) { return new Date(d).toLocaleDateString('zh-TW') }
function memberTypeBg(type: string) {
  return { '企業會員': 'bg-blue-500/40', '個人會員': 'bg-eco-green/40', '政府機構': 'bg-purple-500/40' }[type] || 'bg-gray-500/40'
}
function memberTypeBadge(type: string) {
  return { '企業會員': 'bg-blue-500/20 text-blue-400', '個人會員': 'bg-eco-green/20 text-eco-green', '政府機構': 'bg-purple-500/20 text-purple-400' }[type] || 'bg-gray-500/20 text-gray-400'
}

const filteredMembers = computed(() => members.value.filter((m) => {
  const matchSearch = !search.value || m.name?.toLowerCase().includes(search.value.toLowerCase()) || m.email?.toLowerCase().includes(search.value.toLowerCase())
  const matchType = !typeFilter.value || m.member_type === typeFilter.value
  return matchSearch && matchType
}))

const totalPages = computed(() => Math.ceil(filteredMembers.value.length / perPage))
const paginatedMembers = computed(() => filteredMembers.value.slice((page.value - 1) * perPage, page.value * perPage))

const memberTypeSummary = computed(() => [
  { label: '企業會員', count: members.value.filter((m) => m.member_type === '企業會員').length, color: 'bg-blue-500' },
  { label: '個人會員', count: members.value.filter((m) => m.member_type === '個人會員').length, color: 'bg-eco-green' },
  { label: '政府機構', count: members.value.filter((m) => m.member_type === '政府機構').length, color: 'bg-purple-500' },
])

async function toggleStatus(member: any) {
  const newStatus = member.status === 'active' ? 'inactive' : 'active'
  await supabase.from('members').update({ status: newStatus }).eq('id', member.id)
  member.status = newStatus
}

async function deleteMember(id: string) {
  if (!confirm('確定要刪除此會員？')) return
  await supabase.from('members').delete().eq('id', id)
  members.value = members.value.filter((m) => m.id !== id)
}

async function addMember() {
  addingMember.value = true
  const { data, error } = await supabase.from('members').insert([{ ...newMember, status: 'active' }]).select().single()
  if (!error && data) {
    members.value.unshift(data)
    showAddModal.value = false
    Object.assign(newMember, { name: '', email: '', phone: '', member_type: '個人會員' })
  }
  addingMember.value = false
}

onMounted(async () => {
  const { data } = await supabase.from('members').select('*').order('created_at', { ascending: false })
  members.value = data || []
  loading.value = false
})

watch([search, typeFilter], () => { page.value = 1 })
</script>
