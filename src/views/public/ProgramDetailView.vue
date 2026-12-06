<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageHero from '@/components/public/PageHero.vue'
import { isFirebaseConfigured } from '@/firebase'
import { findPublishedBySlug, listPublished } from '@/services/content'
import { useSiteSettings } from '@/composables/useSiteSettings'
import { paragraphs, truncate, whatsappLink } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const route = useRoute()
const { settings } = useSiteSettings()

const program = ref(null)
const others = ref([])
const loading = ref(true)
const error = ref('')

const programParagraphs = computed(() => paragraphs(program.value?.description || ''))
const waUrl = computed(() =>
  whatsappLink(
    settings.value.whatsapp,
    `Assalamu'alaikum, saya ingin bertanya tentang program ${program.value?.title || ''}.`,
  ),
)

async function loadProgram() {
  loading.value = true
  error.value = ''
  program.value = null
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    const slug = route.params.slug
    const found = await findPublishedBySlug('programs', slug)
    program.value = found
    if (found) {
      setSeo({
        title: found.title,
        description: truncate(found.description, 160),
        image: found.imageUrl,
      })
      const all = await listPublished('programs')
      others.value = all.filter((item) => item.id !== found.id && item.slug !== found.slug).slice(0, 4)
    }
  } catch (err) {
    error.value = err.message || 'Program gagal dimuat.'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.slug,
  () => {
    loadProgram()
    window.scrollTo({ top: 0 })
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <PageHero
      v-if="program"
      eyebrow="Program"
      :title="program.title"
      back-to="/program"
      back-label="Semua program"
    />

    <div class="container detail-page">
      <LoadingState v-if="loading" label="Memuat program…" />
      <ErrorState v-else-if="error" :message="error" title="Program gagal dimuat" @retry="loadProgram" />
      <EmptyState
        v-else-if="!program"
        icon="book"
        title="Program tidak ditemukan"
        description="Program yang Anda cari tidak tersedia atau belum dipublikasikan."
      >
        <AppButton to="/program" variant="secondary">Lihat semua program</AppButton>
      </EmptyState>

      <div v-else class="detail-layout">
        <article class="detail-main">
          <SmartImage
            :src="program.imageUrl || ''"
            :alt="program.imageAlt || program.title"
            ratio="16 / 9"
            rounded="var(--radius-lg)"
            eager
          />
          <div class="detail-prose">
            <p v-for="(paragraph, index) in programParagraphs" :key="index">{{ paragraph }}</p>
            <p v-if="!programParagraphs.length" class="detail-prose__empty">
              Deskripsi program belum ditambahkan.
            </p>
          </div>
        </article>

        <aside class="detail-aside">
          <div class="aside-card">
            <p class="eyebrow">Pendaftaran</p>
            <h2>Tertarik dengan program ini?</h2>
            <p>
              Lihat informasi pendaftaran untuk mengetahui persyaratan dan alurnya. Untuk pertanyaan,
              hubungi admin sekolah melalui WhatsApp.
            </p>
            <div class="aside-card__actions">
              <AppButton to="/pendaftaran" block>Informasi Pendaftaran</AppButton>
              <AppButton v-if="waUrl" :href="waUrl" external variant="secondary" block>
                <AppIcon name="whatsapp" :size="17" />
                Tanya via WhatsApp
              </AppButton>
            </div>
          </div>

          <div v-if="others.length" class="aside-card aside-card--plain">
            <h2 class="aside-card__small-title">Program lainnya</h2>
            <RouterLink
              v-for="other in others"
              :key="other.id"
              :to="`/program/${other.slug}`"
              class="other-link"
            >
              <span>{{ other.title }}</span>
              <AppIcon name="arrow-right" :size="15" />
            </RouterLink>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.detail-page {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 0.9fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
}

.detail-prose {
  padding-top: 1.75rem;
  max-width: 70ch;
}

.detail-prose p {
  margin: 0 0 1.15rem;
  color: var(--ink-soft);
  line-height: 1.85;
  font-size: 1rem;
}

.detail-prose__empty {
  color: var(--muted);
  font-style: italic;
}

.detail-aside {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  position: sticky;
  top: calc(var(--header-h) + 1.25rem);
}

.aside-card {
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--green-200);
  background: linear-gradient(160deg, var(--green-50), var(--white));
}

.aside-card h2 {
  margin: 0 0 0.5rem;
  font-size: 1.2rem;
}

.aside-card p {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--ink-soft);
}

.aside-card__actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.aside-card--plain {
  background: var(--white);
  border-color: var(--line);
}

.aside-card__small-title {
  font-size: 0.95rem;
  margin-bottom: 0.75rem;
}

.other-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0;
  border-top: 1px solid var(--cream-200);
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--green-800);
}

.other-link:hover {
  color: var(--green-600);
}

@media (max-width: 860px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }

  .detail-aside {
    position: static;
  }
}
</style>
