import { getHeader, getRouterParam } from 'h3'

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

  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Missing id' })

  const { data: log, error: fetchError } = await supabase
    .from('login_logs')
    .select('login_at, user_id')
    .eq('id', id)
    .single()

  if (fetchError || !log) throw createError({ statusCode: 404, message: 'Log not found' })
  if (log.user_id !== user.id) throw createError({ statusCode: 403, message: 'Forbidden' })

  const logoutAt = new Date().toISOString()
  const durationSeconds = Math.floor(
    (new Date(logoutAt).getTime() - new Date(log.login_at).getTime()) / 1000,
  )

  const { error } = await supabase
    .from('login_logs')
    .update({ logout_at: logoutAt, duration_seconds: durationSeconds })
    .eq('id', id)

  if (error) throw createError({ statusCode: 500, message: error.message })
  return { ok: true }
})
