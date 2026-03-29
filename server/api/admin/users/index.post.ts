export default defineEventHandler(async (event) => {
  const { email, password, role } = await readBody(event)
  if (!email || !password) throw createError({ statusCode: 400, message: 'Email and password are required' })
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { role: role ?? 'viewer' },
    email_confirm: true,
  })
  if (error) throw createError({ statusCode: 500, message: error.message })
  return {
    id: data.user.id,
    email: data.user.email,
    role: data.user.user_metadata?.role ?? 'viewer',
  }
})
