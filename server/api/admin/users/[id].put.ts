export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const { email, password, role } = await readBody(event)
  const supabase = getSupabaseAdmin()
  const updates: Record<string, unknown> = { user_metadata: { role } }
  if (email) updates.email = email
  if (password) updates.password = password
  const { data, error } = await supabase.auth.admin.updateUserById(id, updates)
  if (error) throw createError({ statusCode: 500, message: error.message })
  return {
    id: data.user.id,
    email: data.user.email,
    role: data.user.user_metadata?.role,
  }
})
