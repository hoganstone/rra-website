<template>
  <div class="min-h-screen bg-gray-900 text-white p-8">
    <h1 class="text-2xl font-bold mb-6">Auth Debug</h1>

    <div class="space-y-4 max-w-lg">
      <!-- Supabase config check -->
      <div class="bg-gray-800 rounded-xl p-4">
        <h2 class="font-bold text-eco-green mb-2">Supabase Client Config</h2>
        <div class="text-sm font-mono space-y-1">
          <div>URL: <span class="text-yellow-300">{{ supabaseUrl }}</span></div>
          <div>Key prefix: <span class="text-yellow-300">{{ keyPrefix }}</span></div>
        </div>
      </div>

      <!-- Direct fetch test -->
      <div class="bg-gray-800 rounded-xl p-4">
        <h2 class="font-bold text-eco-green mb-3">直接 API 測試</h2>
        <button
          class="bg-eco-green text-white px-4 py-2 rounded-lg text-sm"
          @click="testDirectFetch"
        >
          測試登入 API
        </button>
        <pre v-if="directResult" class="mt-3 text-xs bg-black/50 p-3 rounded overflow-auto">{{ directResult }}</pre>
      </div>

      <!-- Supabase SDK test -->
      <div class="bg-gray-800 rounded-xl p-4">
        <h2 class="font-bold text-eco-green mb-3">Supabase SDK 測試</h2>
        <button
          class="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm"
          @click="testSdkLogin"
        >
          測試 SDK 登入
        </button>
        <pre v-if="sdkResult" class="mt-3 text-xs bg-black/50 p-3 rounded overflow-auto">{{ sdkResult }}</pre>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: false })

const supabase = useSupabaseClient()

// Get the Supabase URL from the client
const supabaseUrl = ref('')
const keyPrefix = ref('')

const directResult = ref('')
const sdkResult = ref('')

onMounted(() => {
  // Access internal config
  const config = useRuntimeConfig()
  supabaseUrl.value = (config.public as any).supabase?.url || (config.public as any).supabaseUrl || 'NOT FOUND'
  const key = (config.public as any).supabase?.key || (config.public as any).supabaseKey || ''
  keyPrefix.value = key ? key.substring(0, 30) + '...' : 'NOT FOUND'
})

async function testDirectFetch() {
  const config = useRuntimeConfig()
  const url = (config.public as any).supabase?.url || (config.public as any).supabaseUrl
  const key = (config.public as any).supabase?.key || (config.public as any).supabaseKey

  try {
    const r = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': key,
      },
      body: JSON.stringify({ email: 'admin@rra.org.tw', password: 'Admin2026rra' })
    })
    const data = await r.json()
    directResult.value = `Status: ${r.status}\n${JSON.stringify(data, null, 2)}`
  } catch (e: any) {
    directResult.value = `Error: ${e.message}`
  }
}

async function testSdkLogin() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'admin@rra.org.tw',
    password: 'Admin2026rra',
  })
  sdkResult.value = JSON.stringify({ error: error?.message, hasUser: !!data.user, status: error?.status }, null, 2)
}
</script>
