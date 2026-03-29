const SDG_DEFAULTS = [
  { no: 7,  color: '#FCC30B' },
  { no: 9,  color: '#F36D25' },
  { no: 11, color: '#F99D26' },
  { no: 12, color: '#CF8D2A' },
  { no: 13, color: '#3F7E44' },
  { no: 14, color: '#0A97D9' },
  { no: 15, color: '#56C02B' },
  { no: 17, color: '#19486A' },
]

export default defineEventHandler(async () => {
  try {
    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'sdg_blocks')
      .single()
    return data?.value ?? SDG_DEFAULTS
  } catch {
    return SDG_DEFAULTS
  }
})
