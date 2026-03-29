export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('articles')
    .insert([body])
    .select()
    .single()
  if (error) throw createError({ statusCode: 500, message: error.message })
  return data
})
