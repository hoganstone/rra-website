<template>
  <div class="max-w-2xl space-y-6">
    <!-- Profile Section -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
      <h3 class="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <User class="w-5 h-5 text-eco-green" />
        帳號設定
      </h3>
      <div class="space-y-4">
        <div>
          <label class="block text-sm text-gray-400 mb-1">電子郵件</label>
          <input
            :value="user?.email"
            disabled
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-400 cursor-not-allowed"
          />
        </div>
        <div>
          <label class="block text-sm text-gray-400 mb-1">新密碼</label>
          <input
            v-model="newPassword"
            type="password"
            class="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-eco-green transition-all"
            placeholder="留空表示不更改"
          />
        </div>
        <button
          :disabled="!newPassword || updatingPassword"
          class="bg-eco-green text-white px-6 py-2.5 rounded-xl text-sm font-bold hover:bg-eco-dark transition-all disabled:opacity-40"
          @click="updatePassword"
        >
          {{ updatingPassword ? '更新中...' : '更新密碼' }}
        </button>
        <p v-if="passwordMsg" class="text-eco-green text-sm">{{ passwordMsg }}</p>
      </div>
    </div>

    <!-- Site Settings -->
    <div class="bg-gray-900 border border-white/10 rounded-2xl p-6">
      <h3 class="text-lg font-bold text-white mb-6 flex items-center gap-2">
        <Globe class="w-5 h-5 text-eco-green" />
        網站資訊
      </h3>
      <div class="space-y-4 text-sm">
        <div class="flex justify-between items-center py-3 border-b border-white/10">
          <span class="text-gray-400">協會名稱</span>
          <span class="text-white">資源再生協會 (RRA)</span>
        </div>
        <div class="flex justify-between items-center py-3 border-b border-white/10">
          <span class="text-gray-400">聯絡信箱</span>
          <span class="text-white">contact@rra.org.tw</span>
        </div>
        <div class="flex justify-between items-center py-3 border-b border-white/10">
          <span class="text-gray-400">電話</span>
          <span class="text-white">+886 2 2345 6789</span>
        </div>
        <div class="flex justify-between items-center py-3">
          <span class="text-gray-400">Supabase 連線</span>
          <span class="flex items-center gap-1.5 text-eco-green">
            <span class="w-2 h-2 rounded-full bg-eco-green" />
            已連線
          </span>
        </div>
      </div>
    </div>

    <!-- Danger Zone -->
    <div class="bg-gray-900 border border-red-500/20 rounded-2xl p-6">
      <h3 class="text-lg font-bold text-red-400 mb-4 flex items-center gap-2">
        <AlertTriangle class="w-5 h-5" />
        危險操作
      </h3>
      <div class="flex items-center justify-between">
        <div>
          <p class="text-white text-sm font-medium">登出所有裝置</p>
          <p class="text-gray-500 text-xs mt-0.5">強制登出所有已登入的管理員裝置</p>
        </div>
        <button
          class="text-sm px-4 py-2 border border-red-500/50 text-red-400 rounded-xl hover:bg-red-500/10 transition-all"
          @click="signOutAll"
        >
          強制登出
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { User, Globe, AlertTriangle } from 'lucide-vue-next'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: '系統設定 | RRA 後台' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const router = useRouter()

const newPassword = ref('')
const updatingPassword = ref(false)
const passwordMsg = ref('')

async function updatePassword() {
  updatingPassword.value = true
  const { error } = await supabase.auth.updateUser({ password: newPassword.value })
  if (!error) {
    passwordMsg.value = '密碼已成功更新！'
    newPassword.value = ''
    setTimeout(() => { passwordMsg.value = '' }, 3000)
  }
  updatingPassword.value = false
}

async function signOutAll() {
  if (!confirm('確定要強制登出所有裝置？')) return
  await supabase.auth.signOut({ scope: 'global' })
  router.push('/admin/login')
}
</script>
