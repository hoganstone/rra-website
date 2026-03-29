<template>
  <div>
    <PublicNavbar />
    <PublicHeroSection />
    <PublicAboutSection />
    <PublicPillarsSection />
    <PublicCarbonCalculator />
    <PublicNewsSection />
    <PublicImpactSection />
    <PublicActionSection />
    <PublicContactSection />
    <PublicFooterSection />
  </div>
</template>

<script setup lang="ts">
useScrollReveal()

useHead({
  title: '資源再生協會 | RRA - 永續發展、CSR、ESG、循環經濟',
  meta: [
    {
      name: 'description',
      content:
        '資源再生協會(RRA)致力於推動循環經濟、ESG治理、企業社會責任與減碳行動，共創永續地球。',
    },
  ],
})
</script>
