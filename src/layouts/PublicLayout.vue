<script setup>
import { computed, onMounted, watchEffect } from 'vue'
import SiteHeader from '@/components/public/SiteHeader.vue'
import SiteFooter from '@/components/public/SiteFooter.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { useSiteSettings, loadSiteSettings } from '@/composables/useSiteSettings'
import { isFirebaseConfigured } from '@/firebase'
import { whatsappLink } from '@/utils/format'

const { settings } = useSiteSettings()

const whatsappUrl = computed(() =>
  whatsappLink(
    settings.value.whatsapp,
    "Assalamu'alaikum, saya ingin bertanya tentang TK Habiburrohman.",
  ),
)

watchEffect(() => {
  const favicon = settings.value.faviconUrl || '/logo-tk-habiburrohman.png'
  let link = document.head.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  link.href = favicon
})

onMounted(() => {
  loadSiteSettings()
})
</script>

<template>
  <div class="public-layout">
    <a class="skip-link" href="#konten-utama">Lewati ke konten utama</a>

    <div v-if="!isFirebaseConfigured" class="setup-banner" role="status">
      <AppIcon name="info" :size="16" />
      <span>
        Firebase belum dikonfigurasi. Isi file <code>.env</code> lalu muat ulang halaman agar konten
        dapat dimuat.
      </span>
    </div>

    <SiteHeader />

    <main id="konten-utama">
      <RouterView />
    </main>

    <SiteFooter />

    <a
      v-if="whatsappUrl"
      :href="whatsappUrl"
      class="wa-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Hubungi sekolah melalui WhatsApp"
    >
      <AppIcon name="whatsapp" :size="22" />
      <span>WhatsApp</span>
    </a>
  </div>
</template>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

.setup-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.55rem 1rem;
  background: var(--gold-100);
  border-bottom: 1px solid var(--gold-300);
  color: #7a5c0f;
  font-size: 0.8rem;
  text-align: center;
}

.setup-banner code {
  background: rgba(255, 255, 255, 0.7);
  padding: 0.05rem 0.3rem;
  border-radius: 4px;
  font-size: 0.78rem;
}

.wa-float {
  position: fixed;
  right: 1.1rem;
  bottom: 1.1rem;
  z-index: 50;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.75rem 1.05rem;
  border-radius: var(--radius-full);
  background: #25d366;
  color: #0b2b14;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 700;
  box-shadow: 0 14px 30px -14px rgba(11, 43, 20, 0.7);
  transition:
    transform 0.2s var(--ease),
    background-color 0.2s var(--ease);
}

.wa-float:hover {
  background: #1fbe5a;
  color: #0b2b14;
  transform: translateY(-2px);
}

@media (max-width: 520px) {
  .wa-float span {
    display: none;
  }

  .wa-float {
    padding: 0.85rem;
  }
}
</style>
