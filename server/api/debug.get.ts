export default defineEventHandler(() => {
  const config = useRuntimeConfig()
  return {
    SUPABASE_URL: process.env.SUPABASE_URL ? 'SET' : 'MISSING',
    SUPABASE_KEY: process.env.SUPABASE_KEY ? 'SET' : 'MISSING',
    NUXT_PUBLIC_SUPABASE_URL: process.env.NUXT_PUBLIC_SUPABASE_URL ? 'SET' : 'MISSING',
    NUXT_PUBLIC_SUPABASE_KEY: process.env.NUXT_PUBLIC_SUPABASE_KEY ? 'SET' : 'MISSING',
    SUPABASE_SERVICE_KEY: process.env.SUPABASE_SERVICE_KEY ? 'SET' : 'MISSING',
    NUXT_SUPABASE_SERVICE_KEY: process.env.NUXT_SUPABASE_SERVICE_KEY ? 'SET' : 'MISSING',
    runtimeConfig_supabaseUrl: config.public.supabaseUrl ? 'SET' : 'MISSING',
    runtimeConfig_supabaseKey: config.public.supabaseKey ? 'SET' : 'MISSING',
    runtimeConfig_serviceKey: config.supabaseServiceKey ? 'SET' : 'MISSING',
  }
})
