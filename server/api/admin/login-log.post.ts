import { getHeader } from 'h3'

export default defineEventHandler(async (event) => {
  const authHeader = getHeader(event, 'authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    throw createError({ statusCode: 401, message: 'Unauthorized' })
  }

  const supabase = getSupabaseAdmin()
  const token = authHeader.split(' ')[1]
  const { data: { user }, error: authError } = await supabase.auth.getUser(token)
  if (authError || !user) {
    throw createError({ statusCode: 401, message: 'Invalid token' })
  }

  const ip = (getHeader(event, 'x-forwarded-for')?.split(',')[0].trim())
    ?? getHeader(event, 'x-real-ip')
    ?? event.node.req.socket?.remoteAddress
    ?? 'unknown'

  const { data, error } = await supabase
    .from('login_logs')
    .insert({
      user_id: user.id,
      email: user.email ?? '',
      ip_address: ip,
    })
    .select('id')
    .single()

  if (error) throw createError({ statusCode: 500, message: error.message })
  return { id: data.id }
})
