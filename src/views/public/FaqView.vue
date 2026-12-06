<script setup>
import { onMounted, ref } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageHero from '@/components/public/PageHero.vue'
import { isFirebaseConfigured } from '@/firebase'
import { listPublished } from '@/services/content'
import { useSiteSettings } from '@/composables/useSiteSettings'
import { whatsappLink } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const { settings } = useSiteSettings()

const faqs = ref([])
const loading = ref(true)
const error = ref('')
const openItems = ref([])

const waUrl = () =>
  whatsappLink(settings.value.whatsapp, "Assalamu'alaikum, saya ingin bertanya.")

function toggle(id) {
  openItems.value = openItems.value.includes(id)
    ? openItems.value.filter((item) => item !== id)
    : [...openItems.value, id]
}

function isOpen(id) {
  return openItems.value.includes(id)
}

async function loadFaqs() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    faqs.value = await listPublished('faqs')
  } catch (err) {
    error.value = err.message || 'FAQ gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'FAQ' })
  loadFaqs()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="FAQ"
      title="Pertanyaan yang sering diajukan"
      description="Jawaban atas pertanyaan umum mengenai sekolah dan pendaftaran."
    />

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat FAQ…" />
      <ErrorState v-else-if="error" :message="error" title="FAQ gagal dimuat" @retry="loadFaqs" />

      <EmptyState
        v-else-if="!faqs.length"
        icon="info"
        title="Belum ada FAQ yang dipublikasikan"
        description="Pertanyaan dan jawaban akan tampil di sini setelah admin menerbitkannya."
      />

      <div v-else class="faq-layout">
        <div class="faq-list">
          <article v-for="faq in faqs" :key="faq.id" class="faq-item" :class="{ 'is-open': isOpen(faq.id) }">
            <h2 class="faq-item__heading">
              <button
                type="button"
                class="faq-item__button"
                :aria-expanded="isOpen(faq.id)"
                :aria-controls="`faq-panel-${faq.id}`"
                @click="toggle(faq.id)"
              >
                <span>{{ faq.question }}</span>
                <span class="faq-item__chevron" aria-hidden="true">
                  <AppIcon name="chevron-down" :size="18" />
                </span>
              </button>
            </h2>
            <div v-show="isOpen(faq.id)" :id="`faq-panel-${faq.id}`" class="faq-item__panel">
              <p>{{ faq.answer }}</p>
            </div>
          </article>
        </div>

        <aside class="faq-aside">
          <div class="contact-card">
            <span class="contact-card__icon" aria-hidden="true">
              <AppIcon name="mail" :size="22" />
            </span>
            <h2>Masih ada pertanyaan?</h2>
            <p>Hubungi admin sekolah untuk mendapatkan jawaban langsung.</p>
            <a v-if="settings.whatsapp" :href="waUrl()" class="contact-link" target="_blank" rel="noopener noreferrer">
              <AppIcon name="whatsapp" :size="17" />
              WhatsApp
            </a>
            <RouterLink to="/kontak" class="contact-link">
              <AppIcon name="arrow-right" :size="17" />
              Halaman kontak
            </RouterLink>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.faq-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.65fr) minmax(0, 0.85fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.faq-item {
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--white);
  overflow: hidden;
  transition:
    border-color 0.2s var(--ease),
    box-shadow 0.2s var(--ease);
}

.faq-item.is-open {
  border-color: var(--green-200);
  box-shadow: var(--shadow-sm);
}

.faq-item__heading {
  margin: 0;
  font-size: 1rem;
}

.faq-item__button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  padding: 1.05rem 1.2rem;
  border: 0;
  background: transparent;
  text-align: left;
  font-family: var(--font-heading);
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--green-900);
}

.faq-item__chevron {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--green-50);
  color: var(--green-700);
  transition: transform 0.25s var(--ease);
}

.faq-item.is-open .faq-item__chevron {
  transform: rotate(180deg);
  background: var(--green-100);
}

.faq-item__panel {
  padding: 0 1.2rem 1.15rem;
}

.faq-item__panel p {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.75;
  color: var(--ink-soft);
  white-space: pre-line;
}

.faq-aside {
  position: sticky;
  top: calc(var(--header-h) + 1.25rem);
}

.contact-card {
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  background: linear-gradient(160deg, var(--cream), var(--white));
  border: 1px solid var(--cream-300);
}

.contact-card__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 0.8rem;
  border-radius: 12px;
  background: var(--green-100);
  color: var(--green-700);
}

.contact-card h2 {
  margin: 0 0 0.4rem;
  font-size: 1.1rem;
}

.contact-card p {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--muted);
}

.contact-link {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0;
  border-top: 1px solid var(--cream-200);
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--green-800);
}

.contact-link:hover {
  color: var(--green-600);
}

@media (max-width: 860px) {
  .faq-layout {
    grid-template-columns: 1fr;
  }

  .faq-aside {
    position: static;
  }
}
</style>
