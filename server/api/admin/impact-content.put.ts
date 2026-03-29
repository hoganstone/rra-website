export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'impact_content', value: body }, { onConflict: 'key' })
  if (error) throw createError({ statusCode: 500, message: error.message })
  return { ok: true }
})
