<template>
  <div class="space-y-6">
    <!-- Tabs -->
    <div class="flex gap-2 border-b border-white/10 pb-0">
      <button
        v-for="tab in TABS"
        :key="tab.key"
        class="px-5 py-2.5 text-sm font-medium rounded-t-xl transition-all"
        :class="activeTab === tab.key
          ? 'bg-gray-900 text-white border border-white/10 border-b-gray-900 -mb-px'
          : 'text-gray-400 hover:text-white'"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- ── Tab 1: 使用者管理 ── -->
    <div v-if="activeTab === 'users'" class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-gray-400 text-sm">共 {{ users.length }} 位帳號</p>
        <button
          class="flex items-center gap-2 bg-eco-green text-white rounded-xl px-4 py-2 text-sm font-medium hover:bg-eco-dark transition-all"
          @click="openUserModal(null)"
        >
          <UserPlus class="w-4 h-4" />
          新增帳號
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loadingUsers" class="space-y-3">
        <div v-for="i in 3" :key="i" class="h-16 bg-gray-900 rounded-2xl animate-pulse border border-white/10" />
      </div>

      <!-- User List -->
      <div v-else class="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
              <th class="text-left px-6 py-3">電子郵件</th>
              <th class="text-left px-6 py-3">角色</th>
              <th class="text-left px-6 py-3">最後登入</th>
              <th class="text-right px-6 py-3">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="u in users"
              :key="u.id"
              class="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
            >
              <td class="px-6 py-4 text-white font-medium">
                {{ u.email }}
                <span v-if="u.id === currentUser?.id" class="ml-2 text-[10px] bg-eco-green/20 text-eco-green px-2 py-0.5 rounded-full">本人</span>
              </td>
              <td class="px-6 py-4">
                <span class="px-2.5 py-1 rounded-full text-xs font-bold" :class="ROLE_STYLE[u.role]?.badge ?? 'bg-gray-500/20 text-gray-400'">
                  {{ ROLE_LABEL[u.role] ?? u.role }}
                </span>
              </td>
              <td class="px-6 py-4 text-gray-400">{{ formatDate(u.last_sign_in_at) }}</td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-1">
                  <button class="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all" @click="openUserModal(u)">
                    <Edit3 class="w-4 h-4" />
                  </button>
                  <button
                    class="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all disabled:opacity-30"
                    :disabled="u.id === currentUser?.id"
                    @click="deleteUser(u)"
                  >
                    <Trash2 class="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ── Tab 2: 角色權限設定 ── -->
    <div v-if="activeTab === 'permissions'" class="space-y-4">
      <p class="text-gray-400 text-sm">設定各角色對每個功能的存取權限。管理者擁有所有功能的完整編輯權限。</p>

      <div class="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/10 text-xs uppercase tracking-wider">
              <th class="text-left px-6 py-3 text-gray-400">功能</th>
              <th v-for="role in EDITABLE_ROLES" :key="role" class="px-6 py-3 text-center">
                <span class="font-bold" :class="ROLE_STYLE[role]?.text ?? 'text-gray-300'">{{ ROLE_LABEL[role] }}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="feat in FEATURES"
              :key="feat.key"
              class="border-b border-white/5 last:border-0"
            >
              <td class="px-6 py-3 text-gray-300 font-medium">{{ feat.label }}</td>
              <!-- Admin: always edit, disabled -->
              <td class="px-6 py-3 text-center">
                <span class="text-xs px-2.5 py-1 rounded-full bg-eco-green/20 text-eco-green font-bold">編輯</span>
              </td>
              <!-- Editor & Viewer: selectable -->
              <td v-for="role in ['editor', 'viewer']" :key="role" class="px-6 py-3 text-center">
                <select
                  v-model="rolePerms[role][feat.key]"
                  class="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-eco-green transition-all"
                >
                  <option value="edit">編輯</option>
                  <option value="view">檢視</option>
                  <option value="none">無權限</option>
                </select>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex justify-end">
        <button
          class="px-8 py-3 bg-eco-green text-white rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50"
          :disabled="savingPerms"
          @click="savePermissions"
        >
          {{ savingPerms ? '儲存中...' : '儲存權限設定' }}
        </button>
      </div>
    </div>

    <!-- ── Tab 3: 登入記錄 ── -->
    <div v-if="activeTab === 'login-logs'" class="space-y-4">
      <div class="flex items-center justify-between">
        <p class="text-gray-400 text-sm">最近 300 筆登入記錄</p>
        <button
          class="flex items-center gap-2 bg-white/5 border border-white/10 text-gray-300 rounded-xl px-4 py-2 text-sm hover:bg-white/10 transition-all disabled:opacity-50"
          :disabled="loadingLogs"
          @click="fetchLogs"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': loadingLogs }" />
          重新整理
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loadingLogs" class="space-y-3">
        <div v-for="i in 5" :key="i" class="h-14 bg-gray-900 rounded-2xl animate-pulse border border-white/10" />
      </div>

      <!-- Logs Table -->
      <div v-else class="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/10 text-gray-400 text-xs uppercase tracking-wider">
              <th class="text-left px-6 py-3">帳號</th>
              <th class="text-left px-6 py-3">IP 位址</th>
              <th class="text-left px-6 py-3">登入時間</th>
              <th class="text-left px-6 py-3">登出時間</th>
              <th class="text-left px-6 py-3">在線時間</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="log in loginLogs"
              :key="log.id"
              class="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
            >
              <td class="px-6 py-3 text-white font-medium">{{ log.email }}</td>
              <td class="px-6 py-3 text-gray-400 font-mono text-xs">{{ log.ip_address }}</td>
              <td class="px-6 py-3">
                <div class="flex items-center gap-1.5 text-eco-green text-xs">
                  <LogIn class="w-3.5 h-3.5" />
                  {{ formatLogDate(log.login_at) }}
                </div>
              </td>
              <td class="px-6 py-3">
                <div v-if="log.logout_at" class="flex items-center gap-1.5 text-gray-400 text-xs">
                  <LogOut class="w-3.5 h-3.5" />
                  {{ formatLogDate(log.logout_at) }}
                </div>
                <span v-else class="inline-flex items-center gap-1 text-xs bg-eco-green/20 text-eco-green px-2 py-0.5 rounded-full">
                  <span class="w-1.5 h-1.5 rounded-full bg-eco-green animate-pulse" />
                  在線中
                </span>
              </td>
              <td class="px-6 py-3">
                <div v-if="log.duration_seconds != null" class="flex items-center gap-1.5 text-gray-400 text-xs">
                  <Clock class="w-3.5 h-3.5" />
                  {{ formatDuration(log.duration_seconds) }}
                </div>
                <span v-else-if="!log.logout_at" class="text-gray-600 text-xs">—</span>
                <span v-else class="text-gray-600 text-xs">—</span>
              </td>
            </tr>
            <tr v-if="loginLogs.length === 0">
              <td colspan="5" class="px-6 py-10 text-center text-gray-500 text-sm">尚無登入記錄</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- User Modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition-opacity duration-200" enter-from-class="opacity-0" enter-to-class="opacity-100">
        <div v-if="userModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" @click.self="userModalOpen = false">
          <div class="bg-gray-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div class="flex items-center justify-between mb-6">
              <h3 class="text-lg font-bold text-white">{{ editingUser ? '編輯帳號' : '新增帳號' }}</h3>
              <button class="text-gray-400 hover:text-white" @click="userModalOpen = false"><X class="w-5 h-5" /></button>
            </div>
            <form class="space-y-4" @submit.prevent="saveUser">
              <div>
                <label class="block text-xs text-gray-400 mb-1">電子郵件 *</label>
                <input v-model="userForm.email" type="email" required class="admin-input" placeholder="user@example.com" />
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-1">密碼{{ editingUser ? '（留空則不更改）' : ' *' }}</label>
                <input v-model="userForm.password" type="password" :required="!editingUser" class="admin-input" placeholder="••••••••" autocomplete="new-password" />
              </div>
              <div>
                <label class="block text-xs text-gray-400 mb-2">角色</label>
                <div class="grid grid-cols-3 gap-2">
                  <button
                    v-for="r in ROLES"
                    :key="r.key"
                    type="button"
                    class="py-2 rounded-xl text-sm font-medium border transition-all"
                    :class="userForm.role === r.key
                      ? `${ROLE_STYLE[r.key]?.active} border-transparent`
                      : 'border-white/10 text-gray-400 hover:border-white/30'"
                    @click="userForm.role = r.key"
                  >
                    {{ r.label }}
                  </button>
                </div>
                <p class="text-xs text-gray-500 mt-2">{{ ROLE_DESC[userForm.role] }}</p>
              </div>
              <div class="flex gap-3 pt-2">
                <button type="submit" :disabled="savingUser" class="flex-1 bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50">
                  {{ savingUser ? '儲存中...' : '儲存' }}
                </button>
                <button type="button" class="px-6 py-3 border border-white/20 text-gray-400 rounded-xl hover:border-white/40 hover:text-white transition-all" @click="userModalOpen = false">取消</button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { UserPlus, Edit3, Trash2, X, RefreshCw, Clock, LogIn, LogOut } from 'lucide-vue-next'
import { FEATURES, DEFAULT_PERMISSIONS, type Feature, type Permission } from '~/composables/useAdminPermission'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '帳號設定 | RRA 後台' })

const supabase = useSupabaseClient()
const currentUser = useSupabaseUser()

const TABS = [
  { key: 'users',       label: '使用者管理' },
  { key: 'permissions', label: '角色權限設定' },
  { key: 'login-logs',  label: '登入記錄' },
]
const activeTab = ref('users')

const ROLES = [
  { key: 'admin',  label: '管理者' },
  { key: 'editor', label: '編輯人員' },
  { key: 'viewer', label: '參觀者' },
]
const EDITABLE_ROLES = ['admin', 'editor', 'viewer']

const ROLE_LABEL: Record<string, string> = { admin: '管理者', editor: '編輯人員', viewer: '參觀者' }
const ROLE_DESC: Record<string, string> = {
  admin:  '完整存取所有功能，包含帳號管理',
  editor: '可編輯大部分內容，無法管理帳號',
  viewer: '僅能檢視，無法進行任何修改',
}
const ROLE_STYLE: Record<string, { badge: string; text: string; active: string }> = {
  admin:  { badge: 'bg-eco-green/20 text-eco-green',  text: 'text-eco-green',  active: 'bg-eco-green text-white' },
  editor: { badge: 'bg-blue-500/20 text-blue-400',    text: 'text-blue-400',   active: 'bg-blue-500 text-white'  },
  viewer: { badge: 'bg-gray-500/20 text-gray-400',    text: 'text-gray-300',   active: 'bg-gray-600 text-white'  },
}

// ── Users ──────────────────────────────────────────────────────
type UserItem = { id: string; email: string; role: string; last_sign_in_at: string; created_at: string }

const loadingUsers = ref(true)
const users = ref<UserItem[]>([])
const userModalOpen = ref(false)
const editingUser = ref<UserItem | null>(null)
const savingUser = ref(false)
const userForm = reactive({ email: '', password: '', role: 'editor' })

function formatDate(d: string | null) {
  if (!d) return '從未登入'
  return new Date(d).toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' })
}

function openUserModal(u: UserItem | null) {
  editingUser.value = u
  if (u) {
    Object.assign(userForm, { email: u.email, password: '', role: u.role })
  } else {
    Object.assign(userForm, { email: '', password: '', role: 'editor' })
  }
  userModalOpen.value = true
}

async function saveUser() {
  savingUser.value = true
  try {
    if (editingUser.value) {
      const body: Record<string, string> = { role: userForm.role }
      if (userForm.email !== editingUser.value.email) body.email = userForm.email
      if (userForm.password) body.password = userForm.password
      const updated = await $fetch<UserItem>(`/api/admin/users/${editingUser.value.id}`, { method: 'PUT', body })
      const idx = users.value.findIndex(u => u.id === editingUser.value!.id)
      if (idx !== -1) users.value[idx] = { ...users.value[idx], ...updated }
    } else {
      const created = await $fetch<UserItem>('/api/admin/users', {
        method: 'POST', body: { email: userForm.email, password: userForm.password, role: userForm.role }
      })
      users.value.unshift({ ...created, last_sign_in_at: '', created_at: new Date().toISOString() })
    }
    userModalOpen.value = false
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : '操作失敗'
    alert(msg)
  }
  savingUser.value = false
}

async function deleteUser(u: UserItem) {
  if (!confirm(`確定刪除帳號 ${u.email}？此操作無法復原。`)) return
  try {
    await $fetch(`/api/admin/users/${u.id}`, { method: 'DELETE' })
    users.value = users.value.filter(x => x.id !== u.id)
  } catch (e) { console.error(e) }
}

// ── Permissions ────────────────────────────────────────────────
const savingPerms = ref(false)
const rolePerms = ref<Record<string, Record<Feature, Permission>>>(
  JSON.parse(JSON.stringify({ editor: DEFAULT_PERMISSIONS.editor, viewer: DEFAULT_PERMISSIONS.viewer }))
)

const { data: dbPerms } = await useFetch<Record<string, Record<Feature, Permission>> | null>(
  '/api/admin/role-permissions', { default: () => null }
)

watchEffect(() => {
  if (dbPerms.value) {
    if (dbPerms.value.editor) rolePerms.value.editor = dbPerms.value.editor
    if (dbPerms.value.viewer) rolePerms.value.viewer = dbPerms.value.viewer
  }
})

async function savePermissions() {
  savingPerms.value = true
  try {
    await $fetch('/api/admin/role-permissions', {
      method: 'PUT',
      body: { admin: DEFAULT_PERMISSIONS.admin, ...rolePerms.value }
    })
    alert('權限設定已儲存！')
  } catch (e) { alert('儲存失敗') }
  savingPerms.value = false
}

// ── Login Logs ────────────────────────────────────────────────
type LoginLog = {
  id: string
  email: string
  ip_address: string
  login_at: string
  logout_at: string | null
  duration_seconds: number | null
}

const loadingLogs = ref(false)
const loginLogs = ref<LoginLog[]>([])

function formatLogDate(d: string) {
  return new Date(d).toLocaleString('zh-TW', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  })
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} 秒`
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h} 時 ${m} 分 ${s} 秒`
  return `${m} 分 ${s} 秒`
}

async function fetchLogs() {
  loadingLogs.value = true
  try {
    const { data: { session } } = await supabase.auth.getSession()
    loginLogs.value = await $fetch<LoginLog[]>('/api/admin/login-logs', {
      headers: { Authorization: `Bearer ${session?.access_token}` },
    })
  } catch {}
  loadingLogs.value = false
}

watch(activeTab, (tab) => {
  if (tab === 'login-logs' && loginLogs.value.length === 0) fetchLogs()
})

onMounted(async () => {
  try {
    users.value = await $fetch<UserItem[]>('/api/admin/users-list')
  } catch {}
  loadingUsers.value = false
})
</script>

<style scoped>
.admin-input {
  @apply w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm
    focus:outline-none focus:border-eco-green transition-all;
}
</style>
