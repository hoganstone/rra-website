<template>
  <section id="contact" class="py-24 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid lg:grid-cols-2 gap-16">
        <!-- Info -->
        <div class="scroll-reveal">
          <div class="badge-eco mb-4">{{ t('contact.badge') }}</div>
          <h2 class="text-4xl font-bold text-gray-900 mb-6">{{ t('contact.title') }}</h2>
          <p class="text-lg text-gray-600 mb-8 leading-relaxed">
            {{ t('contact.desc') }}
          </p>

          <div class="space-y-6 mb-10">
            <div v-for="info in contactInfo" :key="info.label" class="flex items-start gap-4">
              <div
                class="w-12 h-12 bg-eco-green/10 rounded-xl flex items-center justify-center text-eco-green flex-shrink-0"
              >
                <component :is="info.icon" class="w-5 h-5" />
              </div>
              <div>
                <h4 class="font-bold text-gray-900">{{ info.label }}</h4>
                <p class="text-gray-600 text-sm leading-relaxed" v-html="info.value" />
              </div>
            </div>
          </div>

          <!-- Social Links -->
          <div class="flex gap-3">
            <a
              v-for="social in socials"
              :key="social.label"
              href="#"
              class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-eco-green hover:text-white transition-all"
              :title="social.label"
            >
              <component :is="social.icon" class="w-4 h-4" />
            </a>
          </div>

          <!-- Office Hours -->
          <div class="mt-10 p-6 bg-eco-light rounded-2xl">
            <h4 class="font-bold text-eco-dark mb-3 flex items-center gap-2">
              <Clock class="w-4 h-4" />
              {{ t('contact.hours_title') }}
            </h4>
            <div class="space-y-1 text-sm text-eco-dark/80">
              <div class="flex justify-between">
                <span>{{ t('contact.hours_weekday') }}</span>
                <span class="font-medium">09:00 - 18:00</span>
              </div>
              <div class="flex justify-between">
                <span>{{ t('contact.hours_saturday') }}</span>
                <span class="font-medium">10:00 - 15:00</span>
              </div>
              <div class="flex justify-between text-gray-500">
                <span>{{ t('contact.hours_holiday') }}</span>
                <span>{{ t('contact.hours_closed') }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Form -->
        <div class="bg-gray-50 rounded-2xl p-8 scroll-reveal">
          <h3 class="text-2xl font-bold text-gray-900 mb-6">{{ t('contact.form_title') }}</h3>
          <form class="space-y-5" @submit.prevent="submitContact">
            <div class="grid md:grid-cols-2 gap-5">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('contact.name_label') }}</label>
                <input
                  v-model="form.name"
                  type="text"
                  required
                  class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none transition-all bg-white"
                  :placeholder="t('contact.name_placeholder')"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('contact.email_form_label') }}</label>
                <input
                  v-model="form.email"
                  type="email"
                  required
                  class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none transition-all bg-white"
                  placeholder="your@email.com"
                />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('contact.org_label') }}</label>
              <select
                v-model="form.orgType"
                class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none transition-all bg-white"
              >
                <option value="">{{ t('contact.org_options.default') }}</option>
                <option value="enterprise">{{ t('contact.org_options.enterprise') }}</option>
                <option value="government">{{ t('contact.org_options.government') }}</option>
                <option value="npo">{{ t('contact.org_options.npo') }}</option>
                <option value="individual">{{ t('contact.org_options.individual') }}</option>
                <option value="academic">{{ t('contact.org_options.academic') }}</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Topic</label>
              <div class="flex flex-wrap gap-2">
                <button
                  v-for="topic in topics"
                  :key="topic"
                  type="button"
                  class="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                  :class="
                    form.topic === topic
                      ? 'bg-eco-green border-eco-green text-white'
                      : 'border-gray-300 text-gray-600 hover:border-eco-green hover:text-eco-green'
                  "
                  @click="form.topic = topic"
                >
                  {{ topic }}
                </button>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">{{ t('contact.message_label') }}</label>
              <textarea
                v-model="form.message"
                rows="4"
                required
                class="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-eco-green focus:border-transparent outline-none transition-all bg-white resize-none"
                :placeholder="t('contact.message_placeholder')"
              />
            </div>

            <button
              type="submit"
              :disabled="submitting"
              class="w-full bg-eco-green text-white py-4 rounded-xl font-bold text-base hover:bg-eco-dark transition-all transform hover:scale-[1.02] shadow-lg shadow-eco-green/30 disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Loader2 v-if="submitting" class="w-5 h-5 animate-spin" />
              <Send v-else class="w-5 h-5" />
              {{ submitting ? t('contact.submitting') : t('contact.submit') }}
            </button>

            <Transition
              enter-active-class="transition-all duration-300"
              enter-from-class="opacity-0 scale-95"
              enter-to-class="opacity-100 scale-100"
            >
              <div
                v-if="success"
                class="flex items-center gap-3 p-4 bg-eco-light rounded-xl border border-eco-green/30"
              >
                <CheckCircle class="w-5 h-5 text-eco-green flex-shrink-0" />
                <p class="text-eco-dark text-sm font-medium">
                  {{ t('contact.success') }}
                </p>
              </div>
            </Transition>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  MapPin,
  Phone,
  Mail,
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  Clock,
  Send,
  Loader2,
  CheckCircle,
} from 'lucide-vue-next'

const { t, tm } = useI18n()

const contactInfo = computed(() => [
  {
    icon: MapPin,
    label: t('contact.address_label'),
    value: `${t('contact.address_line1')}<br>${t('contact.address_line2')}`,
  },
  { icon: Phone, label: t('contact.phone_label'), value: '+886 2 2345 6789' },
  { icon: Mail,  label: t('contact.email_label'), value: 'contact@rra.org.tw' },
])

const socials = [
  { label: 'Facebook',  icon: Facebook },
  { label: 'LinkedIn',  icon: Linkedin },
  { label: 'Twitter',   icon: Twitter },
  { label: 'Instagram', icon: Instagram },
]

const topics = computed(() => tm('contact.topics') as string[])

const form = reactive({
  name: '',
  email: '',
  orgType: '',
  topic: '',
  message: '',
})

const submitting = ref(false)
const success = ref(false)

async function submitContact() {
  submitting.value = true
  try {
    await $fetch('/api/contact', {
      method: 'POST',
      body: { ...form },
    })
    success.value = true
    Object.assign(form, { name: '', email: '', orgType: '', topic: '', message: '' })
    setTimeout(() => {
      success.value = false
    }, 6000)
  } catch (e) {
    console.error(e)
  } finally {
    submitting.value = false
  }
}
</script>
