export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.auth.admin.deleteUser(id)
  if (error) throw createError({ statusCode: 500, message: error.message })
  return { ok: true }
})
