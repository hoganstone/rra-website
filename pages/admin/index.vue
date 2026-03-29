<template>
  <div class="space-y-6">
    <!-- Welcome Banner -->
    <div
      class="bg-gradient-to-r from-eco-dark to-gray-800 rounded-2xl p-6 border border-white/10"
    >
      <div class="flex items-start justify-between">
        <div>
          <h2 class="text-xl font-bold text-white mb-1">
            早安，{{ adminName }} 👋
          </h2>
          <p class="text-gray-400 text-sm">今日共有 {{ stats.pendingContacts }} 筆待處理聯絡表單</p>
        </div>
        <div
          class="w-12 h-12 bg-eco-green/20 rounded-xl flex items-center justify-center"
        >
          <Leaf class="w-6 h-6 text-eco-green" />
        </div>
      </div>
    </div>

    <!-- Stats Cards -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="card in statCards"
        :key="card.label"
        class="bg-gray-900 border border-white/10 rounded-2xl p-5 hover:border-white/20 transition-all"
      >
        <div class="flex items-center justify-between mb-3">
          <div
            class="w-10 h-10 rounded-xl flex items-center justify-center"
            :class="card.iconBg"
          >
            <component :is="card.icon" class="w-5 h-5" :class="card.iconColor" />
          </div>
          <span
            class="text-xs font-medium px-2 py-1 rounded-full"
            :class="card.trend > 0 ? 'bg-eco-green/20 text-eco-green' : 'bg-red-500/20 text-red-400'"
          >
            {{ card.trend > 0 ? '+' : '' }}{{ card.trend }}%
          </span>
        </div>
        <div class="text-2xl font-black text-white mb-1">
          {{ loading ? '...' : card.value }}
        </div>
        <div class="text-xs text-gray-500">{{ card.label }}</div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Recent Contacts -->
      <div class="lg:col-span-2 bg-gray-900 border border-white/10 rounded-2xl p-6">
        <div class="flex items-center justify-between mb-6">
          <h3 class="font-bold text-white">最新聯絡表單</h3>
          <NuxtLink
            to="/admin/contacts"
            class="text-sm text-eco-green hover:text-eco-light transition-colors flex items-center gap-1"
          >
            查看全部
            <ChevronRight class="w-4 h-4" />
          </NuxtLink>
        </div>

        <div v-if="loadingContacts" class="space-y-3">
          <div v-for="i in 4" :key="i" class="h-14 bg-white/5 rounded-xl animate-pulse" />
        </div>
        <div v-else-if="recentContacts.length === 0" class="text-center py-8 text-gray-500">
          <Inbox class="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p class="text-sm">尚無聯絡資料</p>
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="contact in recentContacts"
            :key="contact.id"
            class="flex items-center gap-4 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all"
          >
            <div
              class="w-10 h-10 rounded-full bg-gradient-to-br from-eco-green to-ocean-blue flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            >
              {{ contact.name?.charAt(0) || '?' }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-sm font-medium text-white truncate">{{ contact.name }}</div>
              <div class="text-xs text-gray-500 truncate">{{ contact.email }}</div>
            </div>
            <div class="text-right flex-shrink-0">
              <span
                class="text-xs px-2 py-1 rounded-full"
                :class="
                  contact.status === 'pending'
                    ? 'bg-yellow-500/20 text-yellow-400'
                    : 'bg-eco-green/20 text-eco-green'
                "
              >
                {{ contact.status === 'pending' ? '待處理' : '已回覆' }}
              </span>
              <div class="text-xs text-gray-600 mt-1">{{ formatDate(contact.created_at) }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions & Member Breakdown -->
      <div class="space-y-4">
        <!-- Member Type Chart -->
        <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
          <h3 class="font-bold text-white mb-4">會員組成</h3>
          <div class="space-y-3">
            <div v-for="type in memberTypes" :key="type.label">
              <div class="flex justify-between text-sm mb-1">
                <span class="text-gray-400">{{ type.label }}</span>
                <span class="text-white font-medium">{{ type.count }}</span>
              </div>
              <div class="w-full bg-white/10 rounded-full h-2">
                <div
                  class="h-2 rounded-full transition-all duration-700"
                  :class="type.color"
                  :style="`width: ${type.pct}%`"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
          <h3 class="font-bold text-white mb-4">快速操作</h3>
          <div class="space-y-2">
            <NuxtLink
              v-for="action in quickActions"
              :key="action.label"
              :to="action.to"
              class="flex items-center gap-3 p-3 rounded-xl hover:bg-white/10 transition-all text-gray-400 hover:text-white"
            >
              <component :is="action.icon" class="w-4 h-4" :class="action.color" />
              <span class="text-sm">{{ action.label }}</span>
              <ChevronRight class="w-4 h-4 ml-auto" />
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  Leaf,
  Users,
  Mail,
  TrendingUp,
  ChevronRight,
  Inbox,
  BarChart3,
  Settings,
  FileText,
} from 'lucide-vue-next'

definePageMeta({
  layout: 'admin',
  middleware: 'admin',
})

useHead({ title: '儀表板 | RRA 後台' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()

const adminName = computed(() => user.value?.email?.split('@')[0] || 'Admin')
const loading = ref(true)
const loadingContacts = ref(true)

const stats = reactive({
  totalMembers: 0,
  pendingContacts: 0,
  totalContacts: 0,
  monthlyGrowth: 0,
})

const recentContacts = ref<any[]>([])

const statCards = computed(() => [
  {
    label: '總會員數',
    value: stats.totalMembers,
    icon: Users,
    iconBg: 'bg-eco-green/20',
    iconColor: 'text-eco-green',
    trend: 12,
  },
  {
    label: '待處理表單',
    value: stats.pendingContacts,
    icon: Mail,
    iconBg: 'bg-yellow-500/20',
    iconColor: 'text-yellow-400',
    trend: -3,
  },
  {
    label: '本月新增',
    value: stats.monthlyGrowth,
    icon: TrendingUp,
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    trend: 8,
  },
  {
    label: '總聯絡數',
    value: stats.totalContacts,
    icon: BarChart3,
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
    trend: 5,
  },
])

const memberTypes = ref([
  { label: '企業會員', count: 0, pct: 0, color: 'bg-blue-500' },
  { label: '個人會員', count: 0, pct: 0, color: 'bg-eco-green' },
  { label: '政府機構', count: 0, pct: 0, color: 'bg-purple-500' },
])

const quickActions = [
  { label: '查看聯絡表單', to: '/admin/contacts', icon: Mail, color: 'text-yellow-400' },
  { label: '管理會員', to: '/admin/members', icon: Users, color: 'text-eco-green' },
  { label: '文章管理', to: '/admin/articles', icon: FileText, color: 'text-blue-400' },
  { label: '系統設定', to: '/admin/settings', icon: Settings, color: 'text-gray-400' },
]

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('zh-TW', { month: 'short', day: 'numeric' })
}

onMounted(async () => {
  // Fetch stats
  const [{ count: memberCount }, { count: contactCount }, { count: pendingCount }] =
    await Promise.all([
      supabase.from('members').select('*', { count: 'exact', head: true }),
      supabase.from('contacts').select('*', { count: 'exact', head: true }),
      supabase
        .from('contacts')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending'),
    ])

  stats.totalMembers = memberCount || 0
  stats.totalContacts = contactCount || 0
  stats.pendingContacts = pendingCount || 0
  stats.monthlyGrowth = Math.floor((memberCount || 0) * 0.08)
  loading.value = false

  // Fetch member type breakdown
  const { data: memberData } = await supabase
    .from('members')
    .select('member_type')

  if (memberData) {
    const counts: Record<string, number> = {}
    memberData.forEach((m: any) => {
      counts[m.member_type] = (counts[m.member_type] || 0) + 1
    })
    const total = memberData.length || 1
    memberTypes.value = [
      { label: '企業會員', count: counts['企業會員'] || 0, pct: Math.round(((counts['企業會員'] || 0) / total) * 100), color: 'bg-blue-500' },
      { label: '個人會員', count: counts['個人會員'] || 0, pct: Math.round(((counts['個人會員'] || 0) / total) * 100), color: 'bg-eco-green' },
      { label: '政府機構', count: counts['政府機構'] || 0, pct: Math.round(((counts['政府機構'] || 0) / total) * 100), color: 'bg-purple-500' },
    ]
  }

  // Fetch recent contacts
  const { data: contactData } = await supabase
    .from('contacts')
    .select('id, name, email, status, created_at')
    .order('created_at', { ascending: false })
    .limit(5)

  recentContacts.value = contactData || []
  loadingContacts.value = false
})
</script>
