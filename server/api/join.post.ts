export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.name || !body.email) {
    throw createError({ statusCode: 400, message: '請填寫必填欄位' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(body.email)) {
    throw createError({ statusCode: 400, message: '電子郵件格式不正確' })
  }

  const supabase = getSupabaseAdmin()

  const { data: existing } = await supabase
    .from('members')
    .select('id')
    .eq('email', body.email.toLowerCase())
    .maybeSingle()

  if (existing) {
    throw createError({ statusCode: 409, message: '此電子郵件已是會員' })
  }

  const { error } = await supabase.from('members').insert([{
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    phone: body.phone || null,
    member_type: body.memberType || '個人會員',
    status: 'active',
  }])

  if (error) {
    console.error('Member insert error:', error)
    throw createError({ statusCode: 500, message: '申請失敗，請稍後再試' })
  }

  return { success: true, message: '申請已成功送出，我們將盡快與您聯繫' }
})
