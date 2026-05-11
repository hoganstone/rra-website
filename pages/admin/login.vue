<template>
  <div
    class="min-h-screen bg-gradient-to-br from-gray-950 via-eco-dark/20 to-gray-950 flex items-center justify-center p-4"
  >
    <!-- Background effects -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-eco-green opacity-5 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-ocean-blue opacity-5 rounded-full blur-3xl" />
    </div>

    <div class="relative w-full max-w-md">
      <!-- Card -->
      <div class="bg-gray-900 border border-white/10 rounded-2xl p-8 shadow-2xl">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div
            class="w-16 h-16 bg-gradient-to-br from-eco-green to-ocean-blue rounded-2xl flex items-center justify-center mx-auto mb-4"
          >
            <Recycle class="w-8 h-8 text-white" />
          </div>
          <h1 class="text-2xl font-bold text-white">後台管理系統</h1>
          <p class="text-gray-400 text-sm mt-1">資源再生協會 RRA</p>
        </div>

        <!-- Form -->
        <form class="space-y-5" @submit.prevent="handleLogin">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">電子郵件</label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                v-model="form.email"
                type="email"
                required
                autocomplete="email"
                class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-eco-green focus:ring-1 focus:ring-eco-green transition-all"
                placeholder="admin@rra.org.tw"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">密碼</label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                required
                autocomplete="current-password"
                class="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-12 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-eco-green focus:ring-1 focus:ring-eco-green transition-all"
                placeholder="••••••••"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                @click="showPassword = !showPassword"
              >
                <Eye v-if="!showPassword" class="w-4 h-4" />
                <EyeOff v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- Error -->
          <Transition
            enter-active-class="transition-all duration-200"
            enter-from-class="opacity-0 -translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
          >
            <div
              v-if="errorMsg"
              class="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm"
            >
              <AlertCircle class="w-4 h-4 flex-shrink-0" />
              {{ errorMsg }}
            </div>
          </Transition>

          <button
            type="submit"
            :disabled="loading"
            class="w-full bg-eco-green text-white py-3 rounded-xl font-bold hover:bg-eco-dark transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
            <LogIn v-else class="w-4 h-4" />
            {{ loading ? '登入中...' : '登入後台' }}
          </button>
        </form>

        <!-- Forgot Password -->
        <div class="mt-4 text-center">
          <button
            class="text-sm text-gray-500 hover:text-eco-green transition-colors"
            @click="resetPassword"
          >
            忘記密碼？
          </button>
        </div>

        <!-- Divider -->
        <div class="mt-6 pt-6 border-t border-white/10 text-center">
          <NuxtLink to="/" class="text-sm text-gray-500 hover:text-eco-green transition-colors flex items-center justify-center gap-1">
            <ArrowLeft class="w-3 h-3" />
            返回前台網站
          </NuxtLink>
        </div>
      </div>

      <!-- Demo Hint -->
      <div class="mt-4 p-4 bg-white/5 rounded-xl border border-white/10 text-center">
        <p class="text-xs text-gray-500">
          首次使用請先至
          <a href="https://supabase.com" target="_blank" class="text-eco-green">Supabase</a>
          建立管理員帳號
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Recycle, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, LogIn, ArrowLeft } from 'lucide-vue-next'

definePageMeta({
  layout: false,
  middleware: 'admin',
})

const supabase = useSupabaseClient()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const loading = ref(false)
const errorMsg = ref('')
const showPassword = ref(false)

async function handleLogin() {
  loading.value = true
  errorMsg.value = ''
  try {
    const config = useRuntimeConfig()
    const supabaseUrl = (config.public as any).supabase?.url || (config.public as any).supabaseUrl
    const supabaseKey = (config.public as any).supabase?.key || (config.public as any).supabaseKey

    // Use direct fetch to avoid any SDK-level request transformation issues
    const res = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': supabaseKey,
        'Authorization': `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({ email: form.email, password: form.password }),
    })
    const data = await res.json()

    if (!res.ok || data.error) {
      errorMsg.value = '電子郵件或密碼不正確，請再試一次。'
      return
    }

    // Set session via SDK so useSupabaseUser() works
    await supabase.auth.setSession({
      access_token: data.access_token,
      refresh_token: data.refresh_token,
    })

    // Record login event
    try {
      const logData = await $fetch<{ id: string }>('/api/admin/login-log', {
        method: 'POST',
        headers: { Authorization: `Bearer ${data.access_token}` },
      })
      localStorage.setItem('rra_login_log_id', logData.id)
    } catch {}

    router.push('/admin')
  } catch (e) {
    console.error('Login error:', e)
    errorMsg.value = '登入失敗，請稍後再試。'
  } finally {
    loading.value = false
  }
}

async function resetPassword() {
  if (!form.email) {
    errorMsg.value = '請先輸入電子郵件'
    return
  }
  const { error } = await supabase.auth.resetPasswordForEmail(form.email)
  if (!error) {
    errorMsg.value = ''
    alert('密碼重設信件已發送，請查收您的信箱。')
  }
}

useHead({ title: '後台登入 | RRA 資源再生協會' })
</script>
