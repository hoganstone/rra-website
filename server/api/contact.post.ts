export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  if (!body.name || !body.email || !body.message) {
    throw createError({ statusCode: 400, message: '請填寫必填欄位' })
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(body.email)) {
    throw createError({ statusCode: 400, message: '電子郵件格式不正確' })
  }

  const supabase = getSupabaseAdmin()

  const { error } = await supabase.from('contacts').insert([{
    name: body.name.trim(),
    email: body.email.trim().toLowerCase(),
    org_type: body.orgType || null,
    topic: body.topic || null,
    message: body.message.trim(),
    status: 'pending',
  }])

  if (error) {
    console.error('Contact insert error:', error)
    throw createError({ statusCode: 500, message: '提交失敗，請稍後再試' })
  }

  return { success: true, message: '訊息已成功送出' }
})
