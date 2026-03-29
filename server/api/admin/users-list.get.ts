export default defineEventHandler(async () => {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.auth.admin.listUsers()
  if (error) throw createError({ statusCode: 500, message: error.message })
  return (data.users ?? []).map(u => ({
    id: u.id,
    email: u.email,
    role: (u.user_metadata?.role as string) ?? 'admin',
    last_sign_in_at: u.last_sign_in_at,
    created_at: u.created_at,
  }))
})
