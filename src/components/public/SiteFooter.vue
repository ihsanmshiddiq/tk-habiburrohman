<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { useSiteSettings } from '@/composables/useSiteSettings'
import { contactNumbers } from '@/utils/format'

const { settings } = useSiteSettings()

const logoUrl = computed(() => settings.value.logoUrl || '/logo-tk-habiburrohman.png')
const contacts = computed(() => contactNumbers(settings.value))
const year = new Date().getFullYear()

const navigation = [
  { label: 'Tentang Kami', to: '/tentang-kami' },
  { label: 'Program', to: '/program' },
  { label: 'Kegiatan', to: '/kegiatan' },
  { label: 'Fasilitas', to: '/fasilitas' },
]

const information = [
  { label: 'Galeri', to: '/galeri' },
  { label: 'Pendaftaran', to: '/pendaftaran' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Kontak', to: '/kontak' },
]

const socials = computed(() =>
  [
    { label: 'Instagram', url: settings.value.instagram, icon: 'instagram' },
    { label: 'TikTok', url: settings.value.tiktok, icon: 'tiktok' },
    { label: 'Facebook', url: settings.value.facebook, icon: 'facebook' },
    { label: 'YouTube', url: settings.value.youtube, icon: 'youtube' },
  ].filter((item) => item.url),
)
</script>

<template>
  <footer class="footer">
    <div class="footer__glow" aria-hidden="true"></div>
    <div class="container footer__grid">
      <div class="footer__brand">
        <div class="footer__logo-row">
          <img :src="logoUrl" alt="Logo TK TPA Habiburrohman" class="footer__logo" width="56" height="56" />
          <div>
            <p class="footer__name">{{ settings.schoolName || 'TK TPA Habiburrohman' }}</p>
            <p class="footer__tagline">{{ settings.tagline || 'Islamic School' }}</p>
          </div>
        </div>
        <p v-if="settings.description" class="footer__description">{{ settings.description }}</p>
        <p v-else class="footer__description footer__description--muted">
          Website resmi {{ settings.schoolName || 'TK TPA Habiburrohman' }}.
        </p>

        <div v-if="socials.length" class="footer__socials">
          <a
            v-for="social in socials"
            :key="social.label"
            :href="social.url"
            class="footer__social"
            :aria-label="social.label"
            target="_blank"
            rel="noopener noreferrer"
          >
            <AppIcon :name="social.icon" :size="18" />
          </a>
        </div>
      </div>

      <nav class="footer__column" aria-label="Navigasi footer">
        <h2 class="footer__heading">Navigasi</h2>
        <RouterLink v-for="item in navigation" :key="item.to" :to="item.to" class="footer__link">
          {{ item.label }}
        </RouterLink>
      </nav>

      <nav class="footer__column" aria-label="Informasi footer">
        <h2 class="footer__heading">Informasi</h2>
        <RouterLink v-for="item in information" :key="item.to" :to="item.to" class="footer__link">
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="footer__column footer__column--contact">
        <h2 class="footer__heading">Kontak</h2>
        <a
          v-for="contact in contacts"
          :key="contact.key"
          :href="contact.url"
          class="footer__contact"
          target="_blank"
          rel="noopener noreferrer"
        >
          <AppIcon name="whatsapp" :size="17" />
          <span>{{ contact.label }}: {{ contact.number }}</span>
        </a>
        <a v-if="settings.email" :href="`mailto:${settings.email}`" class="footer__contact">
          <AppIcon name="mail" :size="17" />
          <span>{{ settings.email }}</span>
        </a>
        <p v-if="settings.address" class="footer__contact footer__contact--static">
          <AppIcon name="map-pin" :size="17" />
          <span class="text-block">{{ settings.address }}</span>
        </p>
        <p v-if="settings.hours" class="footer__contact footer__contact--static">
          <AppIcon name="clock" :size="17" />
          <span class="text-block">{{ settings.hours }}</span>
        </p>
        <p v-if="!contacts.length && !settings.email && !settings.address && !settings.hours" class="footer__empty">
          Informasi kontak belum ditambahkan.
        </p>
      </div>
    </div>

    <div class="container footer__bottom">
      <p>© {{ year }} {{ settings.schoolName || 'TK TPA Habiburrohman' }}. Hak cipta dilindungi.</p>
      <p v-if="settings.footerText" class="footer__footer-text">{{ settings.footerText }}</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  position: relative;
  overflow: hidden;
  background: var(--green-950);
  color: rgba(248, 245, 233, 0.82);
  padding-top: clamp(3rem, 6vw, 4.5rem);
}

.footer__glow {
  position: absolute;
  inset: -30% auto auto -10%;
  width: 520px;
  height: 520px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(239, 160, 167, 0.16), transparent 65%);
  pointer-events: none;
}

.footer__grid {
  position: relative;
  display: grid;
  grid-template-columns: 1.6fr 0.8fr 0.8fr 1fr;
  gap: clamp(1.5rem, 4vw, 3rem);
  padding-bottom: 2.75rem;
}

.footer__logo-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  margin-bottom: 1rem;
}

.footer__logo {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--white);
  padding: 2px;
}

.footer__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 1.02rem;
  font-weight: 700;
  color: var(--white);
}

.footer__tagline {
  margin: 0.1rem 0 0;
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.footer__description {
  margin: 0 0 1.1rem;
  font-size: 0.875rem;
  line-height: 1.7;
  max-width: 42ch;
  color: rgba(248, 245, 233, 0.72);
}

.footer__description--muted {
  opacity: 0.72;
}

.footer__socials {
  display: flex;
  gap: 0.5rem;
}

.footer__social {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1px solid rgba(248, 245, 233, 0.2);
  color: var(--cream);
  transition:
    background-color 0.2s var(--ease),
    border-color 0.2s var(--ease);
}

.footer__social:hover {
  background: rgba(248, 245, 233, 0.1);
  border-color: var(--gold-300);
  color: var(--white);
}

.footer__heading {
  margin: 0 0 1rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.footer__column {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  align-items: flex-start;
}

.footer__link {
  font-size: 0.875rem;
  color: rgba(248, 245, 233, 0.78);
}

.footer__link:hover {
  color: var(--white);
}

.footer__contact {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.85rem;
  color: rgba(248, 245, 233, 0.78);
  line-height: 1.55;
}

.footer__contact :deep(.app-icon) {
  margin-top: 0.2rem;
}

.footer__contact:hover {
  color: var(--white);
}

.footer__contact--static {
  margin: 0;
}

.footer__empty {
  margin: 0;
  font-size: 0.82rem;
  color: rgba(248, 245, 233, 0.55);
}

.footer__bottom {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.6rem;
  padding-block: 1.25rem;
  border-top: 1px solid rgba(248, 245, 233, 0.14);
  font-size: 0.78rem;
  color: rgba(248, 245, 233, 0.55);
}

.footer__bottom p {
  margin: 0;
}

.footer__footer-text {
  max-width: 60ch;
  text-align: right;
}

@media (max-width: 900px) {
  .footer__grid {
    grid-template-columns: 1fr 1fr;
  }

  .footer__brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .footer__grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }

  .footer__footer-text {
    text-align: left;
  }
}
</style>
