export default defineEventHandler(async () => {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('articles')
    .select('id, title, excerpt, content, cover_url, tags, created_at')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(9)
  if (error) throw createError({ statusCode: 500, message: error.message })
  return data ?? []
})
