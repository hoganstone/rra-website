export default defineEventHandler(async () => {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'pillars_content')
      .single()
    return data?.value ?? null
  } catch {
    return null
  }
})
