export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  if (!body || typeof body !== 'object') {
    throw createError({ statusCode: 400, message: 'Invalid data' })
  }
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from('site_settings')
    .upsert({ key: 'pillars_content', value: body, updated_at: new Date().toISOString() })
  if (error) throw createError({ statusCode: 500, message: error.message })
  return { ok: true }
})
