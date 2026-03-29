import { createClient } from '@supabase/supabase-js'

export function getSupabaseAdmin() {
  const config = useRuntimeConfig()
  const url =
    process.env.SUPABASE_URL ||
    process.env.NUXT_PUBLIC_SUPABASE_URL ||
    config.public.supabaseUrl

  const key =
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.NUXT_SUPABASE_SERVICE_KEY ||
    config.supabaseServiceKey

  if (!url || !key) {
    throw createError({ statusCode: 500, message: 'Supabase 設定缺失' })
  }

  return createClient(url, key)
}
