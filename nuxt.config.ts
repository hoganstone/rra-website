// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  devtools: { enabled: false },

  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/supabase',
    'shadcn-nuxt',
    '@nuxtjs/i18n',
  ],

  i18n: {
    locales: [
      { code: 'zh-TW', name: '繁體中文', iso: 'zh-TW', file: 'zh-TW.json' },
      { code: 'en',    name: 'English',  iso: 'en-US',  file: 'en.json'   },
      { code: 'ja',    name: '日本語',    iso: 'ja-JP',  file: 'ja.json'   },
    ],
    defaultLocale: 'zh-TW',
    langDir: 'locales/',
    strategy: 'no_prefix',
    lazy: true,
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'rra_locale',
      redirectOn: 'root',
      fallbackLocale: 'zh-TW',
    },
  },

  shadcn: {
    prefix: '',
    componentDir: './components/ui',
  },

  supabase: {
    url: process.env.SUPABASE_URL || process.env.NUXT_PUBLIC_SUPABASE_URL || 'https://cgstqhsbtofmvmqghanl.supabase.co',
    key: process.env.SUPABASE_KEY || process.env.NUXT_PUBLIC_SUPABASE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNnc3RxaHNidG9mbXZtcWdoYW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ3Njk1MDksImV4cCI6MjA5MDM0NTUwOX0.0mlX-PoG9bvzrviEin20_Pe95o-JvwU4hfjeQG4Xr1M',
    redirect: false,
  },

  runtimeConfig: {
    // Server-only (private)
    supabaseServiceKey: '',   // override via NUXT_SUPABASE_SERVICE_KEY
    public: {
      // Exposed to client; override via NUXT_PUBLIC_SUPABASE_URL etc.
      supabaseUrl: '',
      supabaseKey: '',
      siteUrl: 'http://localhost:3000',
    },
  },

  app: {
    head: {
      title: '資源再生協會 | RRA - 永續發展、CSR、ESG、循環經濟',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: '資源再生協會(RRA)致力於推動循環經濟、ESG治理、企業社會責任與減碳行動，共創永續地球。',
        },
        { property: 'og:title', content: '資源再生協會 | RRA' },
        { property: 'og:type', content: 'website' },
      ],
      link: [
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@300;400;500;700;900&family=Outfit:wght@300;400;600;800&display=swap',
        },
        {
          rel: 'sitemap',
          type: 'application/xml',
          title: 'Sitemap',
          href: '/sitemap.xml',
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  compatibilityDate: '2024-09-19',

  nitro: {
    preset: 'vercel',
  },
})
