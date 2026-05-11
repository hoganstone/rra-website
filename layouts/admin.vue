<template>
  <div class="admin-layout min-h-screen bg-gray-950 text-white flex">
    <!-- Sidebar -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-white/10 flex flex-col transition-transform duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ]"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 p-6 border-b border-white/10">
        <div class="w-10 h-10 bg-gradient-to-br from-eco-green to-ocean-blue rounded-xl flex items-center justify-center">
          <Recycle class="w-5 h-5 text-white" />
        </div>
        <div>
          <div class="font-bold text-white">RRA 後台</div>
          <div class="text-xs text-gray-400">資源再生協會</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-4 space-y-1 overflow-y-auto">
        <NuxtLink to="/admin" class="admin-sidebar-link" :class="{ active: route.path === '/admin' }">
          <LayoutDashboard class="w-5 h-5" />
          <span>儀表板</span>
        </NuxtLink>

        <!-- Nav items with permission badges -->
        <template v-for="item in navItems" :key="item.to">
          <NuxtLink
            v-if="permFor(item.feature) !== 'none'"
            :to="item.to"
            class="admin-sidebar-link"
            :class="{ active: route.path === item.to }"
          >
            <component :is="item.icon" class="w-5 h-5" />
            <span>{{ item.label }}</span>
            <span v-if="item.badge && item.badge > 0" class="ml-auto bg-eco-green text-white text-xs px-2 py-0.5 rounded-full">{{ item.badge }}</span>
            <span v-else-if="permFor(item.feature) === 'view'" class="ml-auto text-[10px] bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">檢視</span>
          </NuxtLink>
        </template>

        <!-- Accounts: only for admin -->
        <NuxtLink
          v-if="can('accounts')"
          to="/admin/accounts"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/accounts' }"
        >
          <UserCog class="w-5 h-5" />
          <span>帳號設定</span>
        </NuxtLink>

        <div class="pt-4 border-t border-white/10 mt-4">
          <NuxtLink to="/" class="admin-sidebar-link" target="_blank">
            <Globe class="w-5 h-5" />
            <span>查看前台</span>
            <ExternalLink class="w-3 h-3 ml-auto" />
          </NuxtLink>
        </div>
      </nav>

      <!-- User Info -->
      <div class="p-4 border-t border-white/10">
        <div class="flex items-center gap-3 px-2">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-eco-green to-ocean-blue flex items-center justify-center text-sm font-bold">
            {{ adminInitial }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium text-white truncate">{{ adminEmail }}</div>
            <div class="text-xs" :class="roleStyle.text">{{ roleLabel }}</div>
          </div>
          <button class="text-gray-400 hover:text-white transition-colors" title="登出" @click="logout">
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Overlay (mobile) -->
    <div v-if="sidebarOpen" class="fixed inset-0 z-40 bg-black/50 md:hidden" @click="sidebarOpen = false" />

    <!-- Main Content -->
    <main class="flex-1 md:ml-64 min-h-screen flex flex-col">
      <!-- Top Bar -->
      <header class="sticky top-0 z-30 bg-gray-900/80 backdrop-blur-md border-b border-white/10 px-4 md:px-6 py-4 flex items-center gap-4">
        <button class="md:hidden text-gray-400 hover:text-white" @click="sidebarOpen = !sidebarOpen">
          <Menu class="w-5 h-5" />
        </button>
        <div class="flex-1">
          <h1 class="text-lg font-semibold text-white">{{ pageTitle }}</h1>
        </div>
        <!-- Theme Toggle -->
        <button
          class="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          :title="isDark ? '切換淺色模式' : '切換深色模式'"
          @click="toggleTheme"
        >
          <Sun v-if="isDark" class="w-4 h-4" />
          <Moon v-else class="w-4 h-4" />
        </button>

        <!-- View-only banner -->
        <div v-if="currentPageReadOnly" class="flex items-center gap-1.5 text-xs bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-lg">
          <Eye class="w-3.5 h-3.5" />
          檢視模式
        </div>
        <div class="text-sm text-gray-400">{{ currentDate }}</div>
      </header>

      <!-- Page Content -->
      <div class="flex-1 p-4 md:p-6">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import {
  Recycle, LayoutDashboard, Mail, Users, FileText, Settings,
  Grid3x3, LayoutGrid, BarChart2, Layers, Globe, ExternalLink,
  LogOut, Menu, UserCog, Eye, Info, Sun, Moon,
} from 'lucide-vue-next'
import { useAdminPermission, type Feature } from '~/composables/useAdminPermission'

const route = useRoute()
const router = useRouter()
const supabase = useSupabaseClient()
const user = useSupabaseUser()
const { currentRole, can, permFor } = useAdminPermission()
const { isDark, toggle: toggleTheme } = useTheme()

const sidebarOpen = ref(false)
const pendingContacts = ref(0)

const adminEmail = computed(() => user.value?.email || 'admin@rra.org.tw')
const adminInitial = computed(() => adminEmail.value.charAt(0).toUpperCase())

const ROLE_LABELS: Record<string, string> = { admin: '管理者', editor: '編輯人員', viewer: '參觀者' }
const ROLE_STYLES: Record<string, { text: string }> = {
  admin:  { text: 'text-eco-green' },
  editor: { text: 'text-blue-400'  },
  viewer: { text: 'text-gray-400'  },
}
const roleLabel = computed(() => ROLE_LABELS[currentRole.value] ?? '管理者')
const roleStyle = computed(() => ROLE_STYLES[currentRole.value] ?? ROLE_STYLES.admin)

const navItems = computed(() => [
  { to: '/admin/about',    label: '關於協會', icon: Info,        feature: 'settings' as Feature, badge: 0 },
  { to: '/admin/contacts', label: '聯絡表單', icon: Mail,        feature: 'contacts' as Feature, badge: pendingContacts.value },
  { to: '/admin/members',  label: '會員管理', icon: Users,       feature: 'members'  as Feature, badge: 0 },
  { to: '/admin/articles', label: '文章管理', icon: FileText,    feature: 'articles' as Feature, badge: 0 },
  { to: '/admin/pillars',  label: '核心領域', icon: LayoutGrid,  feature: 'pillars'  as Feature, badge: 0 },
  { to: '/admin/sdg',      label: 'SDGs 設定', icon: Grid3x3,   feature: 'sdg'      as Feature, badge: 0 },
  { to: '/admin/impact',   label: '實際成效', icon: BarChart2,   feature: 'impact'   as Feature, badge: 0 },
  { to: '/admin/action',   label: '行動方案', icon: Layers,      feature: 'action'   as Feature, badge: 0 },
  { to: '/admin/settings', label: '系統設定', icon: Settings,    feature: 'settings' as Feature, badge: 0 },
])

// Map path → feature for "view-only" banner
const PATH_FEATURE: Record<string, Feature> = {
  '/admin/contacts': 'contacts',
  '/admin/members':  'members',
  '/admin/articles': 'articles',
  '/admin/pillars':  'pillars',
  '/admin/sdg':      'sdg',
  '/admin/impact':   'impact',
  '/admin/action':   'action',
  '/admin/settings': 'settings',
  '/admin/accounts': 'accounts',
}

const currentPageReadOnly = computed(() => {
  const feature = PATH_FEATURE[route.path]
  if (!feature) return false
  return permFor(feature) === 'view'
})

const pageTitles: Record<string, string> = {
  '/admin':           '儀表板總覽',
  '/admin/contacts':  '聯絡表單管理',
  '/admin/members':   '會員管理',
  '/admin/articles':  '文章管理',
  '/admin/pillars':   '核心領域管理',
  '/admin/sdg':       'SDGs 設定',
  '/admin/about':     '關於協會管理',
  '/admin/impact':    '實際成效管理',
  '/admin/action':    '行動方案管理',
  '/admin/settings':  '系統設定',
  '/admin/accounts':  '帳號設定',
}
const pageTitle = computed(() => pageTitles[route.path] || '後台管理')
const currentDate = computed(() => new Date().toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric' }))

async function logout() {
  const logId = localStorage.getItem('rra_login_log_id')
  if (logId) {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.access_token) {
      try {
        await $fetch(`/api/admin/login-log/${logId}`, {
          method: 'PATCH',
          headers: { Authorization: `Bearer ${session.access_token}` },
        })
      } catch {}
    }
    localStorage.removeItem('rra_login_log_id')
  }
  await supabase.auth.signOut()
  router.push('/admin/login')
}

onMounted(async () => {
  const { count } = await supabase.from('contacts').select('*', { count: 'exact', head: true }).eq('status', 'pending')
  pendingContacts.value = count || 0
})
</script>
