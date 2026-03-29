import { getHeader, getQuery } from 'h3'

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

  const query = getQuery(event)
  const page = parseInt(query.page as string) || 1
  const limit = parseInt(query.limit as string) || 20
  const memberType = query.member_type as string
  const offset = (page - 1) * limit

  let dbQuery = supabase
    .from('members')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (memberType) dbQuery = dbQuery.eq('member_type', memberType)

  const { data, count, error } = await dbQuery
  if (error) throw createError({ statusCode: 500, message: error.message })

  return { data: data || [], total: count || 0, page, limit, totalPages: Math.ceil((count || 0) / limit) }
})
