<template>
  <div class="min-h-screen bg-gray-950 text-white flex">
    <!-- Sidebar -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 border-r border-white/10 flex flex-col transition-transform duration-300',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      ]"
    >
      <!-- Logo -->
      <div class="flex items-center gap-3 p-6 border-b border-white/10">
        <div
          class="w-10 h-10 bg-gradient-to-br from-eco-green to-ocean-blue rounded-xl flex items-center justify-center"
        >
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
        <NuxtLink
          to="/admin/contacts"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/contacts' }"
        >
          <Mail class="w-5 h-5" />
          <span>聯絡表單</span>
          <span
            v-if="pendingContacts > 0"
            class="ml-auto bg-eco-green text-white text-xs px-2 py-0.5 rounded-full"
            >{{ pendingContacts }}</span
          >
        </NuxtLink>
        <NuxtLink
          to="/admin/members"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/members' }"
        >
          <Users class="w-5 h-5" />
          <span>會員管理</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/articles"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/articles' }"
        >
          <FileText class="w-5 h-5" />
          <span>文章管理</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/pillars"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/pillars' }"
        >
          <LayoutGrid class="w-5 h-5" />
          <span>核心領域</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/sdg"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/sdg' }"
        >
          <Grid3x3 class="w-5 h-5" />
          <span>SDGs 設定</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/impact"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/impact' }"
        >
          <BarChart2 class="w-5 h-5" />
          <span>實際成效</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/action"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/action' }"
        >
          <Layers class="w-5 h-5" />
          <span>行動方案</span>
        </NuxtLink>
        <NuxtLink
          to="/admin/settings"
          class="admin-sidebar-link"
          :class="{ active: route.path === '/admin/settings' }"
        >
          <Settings class="w-5 h-5" />
          <span>系統設定</span>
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
          <div
            class="w-9 h-9 rounded-full bg-gradient-to-br from-eco-green to-ocean-blue flex items-center justify-center text-sm font-bold"
          >
            {{ adminInitial }}
          </div>
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium text-white truncate">{{ adminEmail }}</div>
            <div class="text-xs text-gray-500">管理員</div>
          </div>
          <button
            class="text-gray-400 hover:text-white transition-colors"
            title="登出"
            @click="logout"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>

    <!-- Overlay (mobile) -->
    <div
      v-if="sidebarOpen"
      class="fixed inset-0 z-40 bg-black/50 md:hidden"
      @click="sidebarOpen = false"
    />

    <!-- Main Content -->
    <main class="flex-1 md:ml-64 min-h-screen flex flex-col">
      <!-- Top Bar -->
      <header
        class="sticky top-0 z-30 bg-gray-900/80 backdrop-blur-md border-b border-white/10 px-4 md:px-6 py-4 flex items-center gap-4"
      >
        <button class="md:hidden text-gray-400 hover:text-white" @click="sidebarOpen = !sidebarOpen">
          <Menu class="w-5 h-5" />
        </button>
        <div class="flex-1">
          <h1 class="text-lg font-semibold text-white">{{ pageTitle }}</h1>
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
  Recycle,
  LayoutDashboard,
  Mail,
  Users,
  FileText,
  Settings,
  Grid3x3,
  LayoutGrid,
  BarChart2,
  Layers,
  Globe,
  ExternalLink,
  LogOut,
  Menu,
} from 'lucide-vue-next'

const route = useRoute()
const router = useRouter()
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const sidebarOpen = ref(false)
const pendingContacts = ref(0)

const adminEmail = computed(() => user.value?.email || 'admin@rra.org.tw')
const adminInitial = computed(() => adminEmail.value.charAt(0).toUpperCase())

const pageTitles: Record<string, string> = {
  '/admin': '儀表板總覽',
  '/admin/contacts': '聯絡表單管理',
  '/admin/members': '會員管理',
  '/admin/articles': '文章管理',
  '/admin/pillars': '核心領域管理',
  '/admin/sdg': 'SDGs 設定',
  '/admin/impact': '實際成效管理',
  '/admin/action': '行動方案管理',
  '/admin/settings': '系統設定',
}

const pageTitle = computed(() => pageTitles[route.path] || '後台管理')

const currentDate = computed(() =>
  new Date().toLocaleDateString('zh-TW', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
)

async function logout() {
  await supabase.auth.signOut()
  router.push('/admin/login')
}

onMounted(async () => {
  // Fetch pending contact count
  const { count } = await supabase
    .from('contacts')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending')
  pendingContacts.value = count || 0
})
</script>
