export default defineEventHandler(async () => {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'role_permissions')
      .single()
    return data?.value ?? null
  } catch {
    return null
  }
})
