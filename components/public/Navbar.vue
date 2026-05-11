<template>
  <nav
    id="navbar"
    class="fixed w-full z-50 transition-all duration-300"
    :class="{ 'bg-gray-900/95 backdrop-blur-md shadow-lg': scrolled }"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center h-20">
        <!-- Logo -->
        <a href="#home" class="flex items-center space-x-3">
          <div class="w-10 h-10 bg-gradient-to-br from-eco-green to-ocean-blue rounded-lg flex items-center justify-center">
            <Recycle class="w-5 h-5 text-white" />
          </div>
          <span class="text-2xl font-bold text-white tracking-tight">
            RRA<span class="text-eco-green">資源再生</span>
          </span>
        </a>

        <!-- Desktop Nav -->
        <div class="hidden md:flex items-center space-x-6">
          <a v-for="link in navLinks" :key="link.href" :href="link.href"
            class="text-white hover:text-eco-green transition-colors font-medium text-sm">
            {{ link.label }}
          </a>
          <a href="#contact"
            class="bg-eco-green text-white px-5 py-2 rounded-full hover:bg-eco-dark transition-all transform hover:scale-105 text-sm font-medium">
            {{ t('nav.join') }}
          </a>
          <!-- Theme Toggle -->
          <button
            class="glass-effect text-white p-2 rounded-full hover:bg-white/20 transition-all"
            :title="isDark ? '切換淺色模式' : '切換深色模式'"
            @click="toggleTheme"
          >
            <Sun v-if="isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>

          <!-- Language Switcher -->
          <div class="relative" ref="langDropdown">
            <button
              class="flex items-center gap-1.5 glass-effect text-white px-3 py-1.5 rounded-full text-sm hover:bg-white/20 transition-all"
              @click="langOpen = !langOpen"
            >
              <Globe class="w-4 h-4" />
              <span>{{ currentLocaleLabel }}</span>
              <ChevronDown class="w-3 h-3" :class="{ 'rotate-180': langOpen }" style="transition: transform .2s" />
            </button>
            <Transition
              enter-active-class="transition-all duration-150 ease-out"
              enter-from-class="opacity-0 scale-95 -translate-y-1"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition-all duration-100 ease-in"
              leave-from-class="opacity-100 scale-100"
              leave-to-class="opacity-0 scale-95"
            >
              <div v-if="langOpen"
                class="absolute right-0 top-full mt-2 w-36 bg-gray-900 border border-white/10 rounded-xl shadow-xl overflow-hidden">
                <button
                  v-for="loc in locales"
                  :key="loc.code"
                  class="w-full text-left px-4 py-2.5 text-sm text-gray-300 hover:bg-white/10 hover:text-white transition-colors flex items-center justify-between"
                  :class="{ 'text-eco-green bg-eco-green/10': locale === loc.code }"
                  @click="switchLocale(loc.code)"
                >
                  {{ loc.name }}
                  <Check v-if="locale === loc.code" class="w-3 h-3" />
                </button>
              </div>
            </Transition>
          </div>
        </div>

        <!-- Mobile Toggle -->
        <div class="md:hidden flex items-center gap-3">
          <!-- Mobile Theme Toggle -->
          <button class="glass-effect text-white p-2 rounded-lg" @click="toggleTheme">
            <Sun v-if="isDark" class="w-4 h-4" />
            <Moon v-else class="w-4 h-4" />
          </button>
          <!-- Mobile Language -->
          <div class="relative">
            <button class="glass-effect text-white p-2 rounded-lg" @click="mobileLangOpen = !mobileLangOpen">
              <Globe class="w-4 h-4" />
            </button>
            <div v-if="mobileLangOpen"
              class="absolute right-0 top-full mt-2 w-32 bg-gray-900 border border-white/10 rounded-xl shadow-xl overflow-hidden z-10">
              <button
                v-for="loc in locales" :key="loc.code"
                class="w-full text-left px-3 py-2 text-xs text-gray-300 hover:bg-white/10 transition-colors"
                :class="{ 'text-eco-green': locale === loc.code }"
                @click="switchLocale(loc.code); mobileLangOpen = false"
              >{{ loc.name }}</button>
            </div>
          </div>
          <button class="text-white" @click="mobileOpen = !mobileOpen">
            <X v-if="mobileOpen" class="w-6 h-6" />
            <Menu v-else class="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile Menu -->
    <Transition
      enter-active-class="transition-all duration-300 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
    >
      <div v-if="mobileOpen" class="md:hidden bg-gray-900 border-t border-white/10">
        <div class="px-4 pt-2 pb-6 space-y-1">
          <a v-for="link in navLinks" :key="link.href" :href="link.href"
            class="block text-white py-3 hover:text-eco-green transition-colors border-b border-white/5"
            @click="mobileOpen = false">
            {{ link.label }}
          </a>
          <a href="#contact" class="block text-eco-green font-bold py-3" @click="mobileOpen = false">
            {{ t('nav.join') }}
          </a>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<script setup lang="ts">
import { Recycle, Menu, X, Globe, ChevronDown, Check, Sun, Moon } from 'lucide-vue-next'

const { t, locale, locales, setLocale } = useI18n()
const { isDark, toggle: toggleTheme } = useTheme()

const scrolled = ref(false)
const mobileOpen = ref(false)
const langOpen = ref(false)
const mobileLangOpen = ref(false)
const langDropdown = ref<HTMLElement | null>(null)

const navLinks = computed(() => [
  { href: '#home',    label: t('nav.home') },
  { href: '#about',   label: t('nav.about') },
  { href: '#pillars', label: t('nav.pillars') },
  { href: '#impact',  label: t('nav.impact') },
  { href: '#action',  label: t('nav.action') },
])

const currentLocaleLabel = computed(
  () => (locales.value as any[]).find((l: any) => l.code === locale.value)?.name || locale.value
)

async function switchLocale(code: string) {
  await setLocale(code)
  langOpen.value = false
}

onMounted(() => {
  window.addEventListener('scroll', () => { scrolled.value = window.scrollY > 50 })
  document.addEventListener('click', (e) => {
    if (langDropdown.value && !langDropdown.value.contains(e.target as Node)) {
      langOpen.value = false
    }
  })
})
</script>
