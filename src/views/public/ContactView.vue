<script setup>
import { computed, onMounted } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import PageHero from '@/components/public/PageHero.vue'
import ContentPlaceholder from '@/components/public/ContentPlaceholder.vue'
import { loadSiteSettings, useSiteSettings } from '@/composables/useSiteSettings'
import { contactNumbers, whatsappLink } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const { settings } = useSiteSettings()

const waUrl = computed(() =>
  whatsappLink(settings.value.whatsapp, "Assalamu'alaikum, saya ingin bertanya."),
)

const contactItems = computed(() =>
  [
    {
      key: 'address',
      icon: 'map-pin',
      label: 'Alamat',
      value: settings.value.address,
      link: '',
      multiline: true,
    },
    ...contactNumbers(settings.value).map((contact) => ({
      key: contact.key,
      icon: 'whatsapp',
      label: contact.label,
      value: contact.number,
      link: contact.url,
      external: true,
    })),
    {
      key: 'email',
      icon: 'mail',
      label: 'Email',
      value: settings.value.email,
      link: settings.value.email ? `mailto:${settings.value.email}` : '',
    },
    {
      key: 'hours',
      icon: 'clock',
      label: 'Jam operasional',
      value: settings.value.hours,
      multiline: true,
    },
  ].filter((item) => item.value),
)

const socials = computed(() =>
  [
    { label: 'Instagram', url: settings.value.instagram, icon: 'instagram' },
    { label: 'TikTok', url: settings.value.tiktok, icon: 'tiktok' },
    { label: 'Facebook', url: settings.value.facebook, icon: 'facebook' },
    { label: 'YouTube', url: settings.value.youtube, icon: 'youtube' },
  ].filter((item) => item.url),
)

onMounted(async () => {
  setSeo({ title: 'Kontak' })
  await loadSiteSettings()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Kontak"
      title="Hubungi kami"
      description="Alamat, kontak, dan jam operasional resmi sekolah."
    >
      <AppButton v-if="waUrl" :href="waUrl" external>
        <AppIcon name="whatsapp" :size="18" />
        WhatsApp
      </AppButton>
    </PageHero>

    <div class="container page-content">
      <template v-if="contactItems.length">
        <div class="contact-layout">
          <div class="contact-cards">
            <a
              v-for="item in contactItems"
              :key="item.key"
              :href="item.link || undefined"
              :target="item.external ? '_blank' : undefined"
              :rel="item.external ? 'noopener noreferrer' : undefined"
              class="contact-card"
              :class="{ 'contact-card--static': !item.link }"
            >
              <span class="contact-card__icon" aria-hidden="true">
                <AppIcon :name="item.icon" :size="20" />
              </span>
              <div>
                <p class="contact-card__label">{{ item.label }}</p>
                <p class="contact-card__value" :class="{ 'text-block': item.multiline }">
                  {{ item.value }}
                </p>
              </div>
            </a>
          </div>

          <div class="contact-aside">
            <div v-if="settings.mapsEmbedUrl" class="map-card">
              <iframe
                :src="settings.mapsEmbedUrl"
                title="Peta lokasi sekolah"
                loading="lazy"
                referrerpolicy="no-referrer-when-downgrade"
                allowfullscreen
              ></iframe>
            </div>
            <div v-else class="map-placeholder">
              <AppIcon name="map-pin" :size="26" />
              <h2>Peta lokasi</h2>
              <p>Peta akan tampil setelah lokasi resmi sekolah dikonfirmasi dan ditambahkan oleh admin.</p>
            </div>

            <div v-if="socials.length" class="social-card">
              <h2 class="social-card__title">Media sosial</h2>
              <div class="social-card__links">
                <a
                  v-for="social in socials"
                  :key="social.label"
                  :href="social.url"
                  class="social-card__link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <AppIcon :name="social.icon" :size="18" />
                  {{ social.label }}
                </a>
              </div>
            </div>
          </div>
        </div>
      </template>

      <ContentPlaceholder
        v-else
        icon="map-pin"
        title="Informasi kontak belum ditambahkan"
        description="Alamat, WhatsApp, email, dan jam operasional akan tampil setelah diisi pada Pengaturan Website."
      />
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(1.25rem, 4vw, 2.5rem);
  align-items: start;
}

.contact-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.contact-card {
  display: flex;
  gap: 0.8rem;
  align-items: flex-start;
  padding: 1.25rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink);
  transition:
    transform 0.2s var(--ease),
    border-color 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
}

.contact-card:not(.contact-card--static):hover {
  transform: translateY(-2px);
  border-color: var(--green-200);
  box-shadow: var(--shadow-sm);
  color: var(--ink);
}

.contact-card__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 12px;
  background: var(--green-100);
  color: var(--green-700);
}

.contact-card__label {
  margin: 0 0 0.2rem;
  font-family: var(--font-heading);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.contact-card__value {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.65;
  color: var(--ink);
  overflow-wrap: anywhere;
}

.contact-aside {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.map-card {
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--cream-200);
  aspect-ratio: 4 / 3;
}

.map-card iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.map-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  aspect-ratio: 4 / 3;
  padding: 2rem;
  text-align: center;
  border-radius: var(--radius-lg);
  border: 1px dashed var(--green-200);
  background:
    radial-gradient(circle at 80% 20%, rgba(239, 160, 167, 0.18), transparent 50%),
    var(--green-50);
  color: var(--green-700);
}

.map-placeholder h2 {
  margin: 0.4rem 0 0;
  font-size: 1.05rem;
}

.map-placeholder p {
  margin: 0;
  max-width: 38ch;
  font-size: 0.85rem;
  line-height: 1.65;
  color: var(--muted);
}

.social-card {
  padding: 1.25rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
}

.social-card__title {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
}

.social-card__links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.social-card__link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.9rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--line);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--green-800);
}

.social-card__link:hover {
  background: var(--green-50);
  border-color: var(--green-200);
}

@media (max-width: 900px) {
  .contact-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .contact-cards {
    grid-template-columns: 1fr;
  }
}
</style>
