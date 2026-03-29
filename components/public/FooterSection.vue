<template>
  <footer class="bg-gray-900 text-white py-16 border-t border-gray-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid md:grid-cols-4 gap-10 mb-12">
        <!-- Brand -->
        <div class="col-span-2 md:col-span-1">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-9 h-9 bg-eco-green rounded-lg flex items-center justify-center">
              <Recycle class="w-5 h-5 text-white" />
            </div>
            <span class="text-xl font-bold">RRA資源再生</span>
          </div>
          <p class="text-gray-400 text-sm leading-relaxed mb-6">
            {{ t('footer.desc') }}
          </p>
          <div class="flex items-center gap-2 text-sm text-gray-500">
            <Shield class="w-4 h-4 text-eco-green" />
            {{ t('footer.cert') }}
          </div>
        </div>

        <!-- Quick Links -->
        <div>
          <h4 class="font-bold mb-5 text-eco-green">{{ t('footer.quick_title') }}</h4>
          <ul class="space-y-3 text-sm text-gray-400">
            <li v-for="link in quickLinks" :key="link.label">
              <a :href="link.href" class="hover:text-white transition-colors flex items-center gap-1.5">
                <ChevronRight class="w-3 h-3" />
                {{ link.label }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Resources -->
        <div>
          <h4 class="font-bold mb-5 text-eco-green">{{ t('footer.resources_title') }}</h4>
          <ul class="space-y-3 text-sm text-gray-400">
            <li v-for="link in resourceLinks" :key="link">
              <a href="#" class="hover:text-white transition-colors flex items-center gap-1.5">
                <FileDown class="w-3 h-3" />
                {{ link }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Newsletter -->
        <div>
          <h4 class="font-bold mb-5 text-eco-green">{{ t('footer.newsletter_title') }}</h4>
          <p class="text-gray-400 text-sm mb-4">{{ t('footer.newsletter_desc') }}</p>
          <div class="flex gap-2">
            <input
              v-model="newsletterEmail"
              type="email"
              placeholder="your@email.com"
              class="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-eco-green transition-colors"
            />
            <button
              class="bg-eco-green text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-eco-dark transition-colors"
              @click="subscribeNewsletter"
            >
              {{ t('footer.newsletter_btn') }}
            </button>
          </div>
          <p v-if="subscribed" class="text-eco-green text-xs mt-2">{{ t('footer.newsletter_success') }}</p>
        </div>
      </div>

      <!-- Bottom -->
      <div
        class="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4"
      >
        <div class="text-sm text-gray-500">
          © {{ currentYear }} {{ t('footer.copyright') }}
        </div>
        <div class="flex flex-wrap gap-6 text-sm text-gray-500">
          <a href="#" class="hover:text-white transition-colors">{{ t('footer.privacy') }}</a>
          <a href="#" class="hover:text-white transition-colors">{{ t('footer.terms') }}</a>
          <a href="#" class="hover:text-white transition-colors">{{ t('footer.cookies') }}</a>
          <NuxtLink to="/admin/login" class="hover:text-eco-green transition-colors">{{ t('footer.admin') }}</NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { Recycle, Shield, ChevronRight, FileDown } from 'lucide-vue-next'

const { t, tm } = useI18n()

const currentYear = new Date().getFullYear()
const newsletterEmail = ref('')
const subscribed = ref(false)

const quickLinks = computed(() => [
  { href: '#about',   label: t('footer.quick_links.about') },
  { href: '#pillars', label: t('footer.quick_links.pillars') },
  { href: '#impact',  label: t('footer.quick_links.impact') },
  { href: '#action',  label: t('footer.quick_links.action') },
  { href: '#contact', label: t('footer.quick_links.contact') },
])

const resourceLinks = computed(() => tm('footer.resources') as string[])

function subscribeNewsletter() {
  if (newsletterEmail.value) {
    subscribed.value = true
    newsletterEmail.value = ''
    setTimeout(() => {
      subscribed.value = false
    }, 4000)
  }
}
</script>
