<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageHero from '@/components/public/PageHero.vue'
import ContentPlaceholder from '@/components/public/ContentPlaceholder.vue'
import { isFirebaseConfigured } from '@/firebase'
import { getPublishedDoc } from '@/services/content'
import { loadSiteSettings, useSiteSettings } from '@/composables/useSiteSettings'
import { contactNumbers, paragraphs, splitLines, truncate, whatsappLink } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const { settings } = useSiteSettings()

const admission = ref(null)
const loading = ref(true)
const error = ref('')

const introParagraphs = computed(() => paragraphs(admission.value?.intro || ''))
const requirements = computed(() => splitLines(admission.value?.requirements || ''))
const schedule = computed(() => splitLines(admission.value?.schedule || ''))
const learning = computed(() => splitLines(admission.value?.learning || ''))
const steps = computed(() => splitLines(admission.value?.steps || ''))
const hasDetails = computed(
  () =>
    introParagraphs.value.length > 0 ||
    requirements.value.length > 0 ||
    schedule.value.length > 0 ||
    learning.value.length > 0 ||
    steps.value.length > 0 ||
    Boolean(admission.value?.note),
)
const heroDescription = computed(() =>
  admission.value?.bannerUrl || hasDetails.value
    ? `Informasi pendaftaran siswa baru ${settings.value.schoolName}.`
    : 'Informasi resmi pendaftaran siswa baru akan tampil di sini setelah dikonfirmasi dan diterbitkan oleh sekolah.',
)
const waUrl = computed(() =>
  whatsappLink(settings.value.whatsapp, "Assalamu'alaikum, saya ingin bertanya tentang pendaftaran."),
)
const contacts = computed(() =>
  contactNumbers(settings.value, "Assalamu'alaikum, saya ingin bertanya tentang pendaftaran."),
)

async function loadAdmission() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    admission.value = await getPublishedDoc('admission', 'info')
    if (admission.value?.intro) {
      setSeo({
        title: admission.value.title || 'Pendaftaran',
        description: truncate(admission.value.intro, 160),
      })
    }
  } catch (err) {
    error.value = err.message || 'Informasi pendaftaran gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  setSeo({ title: 'Pendaftaran' })
  await loadSiteSettings()
  loadAdmission()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Pendaftaran"
      title="Informasi pendaftaran"
      :description="heroDescription"
    >
      <AppButton v-if="waUrl" :href="waUrl" external>
        <AppIcon name="whatsapp" :size="18" />
        Tanya via WhatsApp
      </AppButton>
      <AppButton to="/kontak" variant="secondary">Kontak Sekolah</AppButton>
    </PageHero>

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat informasi pendaftaran…" />
      <ErrorState
        v-else-if="error"
        :message="error"
        title="Informasi pendaftaran gagal dimuat"
        @retry="loadAdmission"
      />

      <template v-else>
        <figure v-if="admission?.bannerUrl" class="admission-banner">
          <SmartImage
            :src="admission.bannerUrl"
            :alt="admission.bannerAlt || 'Banner pendaftaran siswa baru'"
            ratio="1 / 1"
            rounded="var(--radius-lg)"
            eager
          />
        </figure>

        <div v-if="admission && hasDetails" class="admission-layout">
          <article class="admission-main">
            <section v-if="introParagraphs.length" class="admission-block">
              <p class="eyebrow">Pengantar</p>
              <h2>{{ admission.title || 'Pendaftaran siswa baru' }}</h2>
              <p v-for="(paragraph, index) in introParagraphs" :key="index" class="admission-text">
                {{ paragraph }}
              </p>
              <p v-if="!introParagraphs.length" class="admission-text admission-text--muted">
                Pengantar pendaftaran belum ditambahkan.
              </p>
            </section>

            <div v-if="requirements.length || schedule.length" class="admission-grid">
              <section v-if="requirements.length" class="admission-card">
                <span class="admission-card__icon" aria-hidden="true">
                  <AppIcon name="check" :size="19" />
                </span>
                <h2>Persyaratan</h2>
                <ul>
                  <li v-for="item in requirements" :key="item">{{ item }}</li>
                </ul>
              </section>

              <section v-if="schedule.length" class="admission-card admission-card--gold">
                <span class="admission-card__icon" aria-hidden="true">
                  <AppIcon name="calendar" :size="19" />
                </span>
                <h2>Jadwal</h2>
                <ul>
                  <li v-for="item in schedule" :key="item">{{ item }}</li>
                </ul>
              </section>
            </div>

            <section v-if="learning.length" class="admission-block">
              <p class="eyebrow">Pembelajaran</p>
              <h2>Materi pembelajaran</h2>
              <ul class="learning-list">
                <li v-for="item in learning" :key="item">
                  <AppIcon name="check" :size="15" />
                  <span>{{ item }}</span>
                </li>
              </ul>
            </section>

            <section v-if="steps.length" class="admission-block">
              <p class="eyebrow">Alur Pendaftaran</p>
              <h2>Langkah-langkah</h2>
              <ol class="steps">
                <li v-for="(step, index) in steps" :key="step" class="step">
                  <span class="step__number">{{ String(index + 1).padStart(2, '0') }}</span>
                  <span class="step__text">{{ step }}</span>
                </li>
              </ol>
            </section>

            <section v-if="admission.note" class="admission-note">
              <AppIcon name="info" :size="18" />
              <p>{{ admission.note }}</p>
            </section>
          </article>

          <aside class="admission-aside">
            <div class="aside-card">
              <p class="eyebrow">Butuh bantuan?</p>
              <h2>Tanya admin sekolah</h2>
              <p>
                Untuk pertanyaan mengenai pendaftaran, silakan hubungi admin sekolah melalui WhatsApp
                atau halaman kontak.
              </p>
              <div class="aside-card__actions">
                <AppButton
                  v-for="contact in contacts"
                  :key="contact.key"
                  :href="contact.url"
                  external
                  block
                >
                  <AppIcon name="whatsapp" :size="17" />
                  {{ contact.label }} · {{ contact.number }}
                </AppButton>
                <AppButton to="/kontak" variant="secondary" block>Halaman Kontak</AppButton>
              </div>
              <p v-if="!contacts.length" class="aside-card__hint">
                Nomor WhatsApp resmi belum diatur pada pengaturan website.
              </p>
            </div>
          </aside>
        </div>

        <ContentPlaceholder
          v-else-if="!admission"
          title="Informasi pendaftaran belum diterbitkan"
          description="Admin sekolah perlu mengisi persyaratan, jadwal, alur, dan biaya (jika sudah dikonfirmasi) pada dashboard sebelum halaman ini tampil."
        />
      </template>
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.admission-banner {
  max-width: 620px;
  margin: 0 auto 2.5rem;
  padding: 0.6rem;
  border-radius: var(--radius-lg);
  background: var(--white);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-sm);
}

.admission-banner :deep(.smart-image) {
  display: block;
}

.admission-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 0.85fr);
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
}

.admission-block {
  margin-bottom: 2.25rem;
  padding-bottom: 2.25rem;
  border-bottom: 1px solid var(--cream-300);
}

.admission-block h2 {
  margin: 0 0 0.85rem;
  font-size: clamp(1.35rem, 2.6vw, 1.75rem);
}

.admission-text {
  margin: 0 0 1rem;
  color: var(--ink-soft);
  line-height: 1.85;
}

.admission-text--muted {
  color: var(--muted);
  font-style: italic;
}

.admission-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 2.25rem;
}

.admission-card {
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  background: var(--green-50);
  border: 1px solid var(--green-200);
}

.admission-card--gold {
  background: var(--gold-100);
  border-color: var(--gold-300);
}

.admission-card__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-bottom: 0.7rem;
  border-radius: 12px;
  background: var(--white);
  color: var(--green-700);
  border: 1px solid var(--green-200);
}

.admission-card--gold .admission-card__icon {
  color: var(--gold-600);
  border-color: var(--gold-300);
}

.admission-card h2 {
  margin: 0 0 0.65rem;
  font-size: 1.15rem;
}

.admission-card ul,
.admission-block--fees ul {
  margin: 0;
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.9rem;
  color: var(--ink-soft);
  line-height: 1.65;
}

.admission-block--fees {
  padding: 1.5rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--white);
}

.learning-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.925rem;
  color: var(--ink-soft);
  line-height: 1.55;
}

.learning-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
}

.learning-list :deep(.app-icon) {
  margin-top: 0.2rem;
  color: var(--green-700);
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.step {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 0.9rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
}

.step__number {
  font-family: var(--font-heading);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--gold-600);
  padding-top: 0.15rem;
}

.step__text {
  font-size: 0.925rem;
  color: var(--ink-soft);
  line-height: 1.6;
}

.admission-note {
  display: flex;
  gap: 0.6rem;
  align-items: flex-start;
  padding: 1rem 1.15rem;
  border-radius: var(--radius-md);
  background: var(--gold-100);
  border: 1px solid var(--gold-300);
  color: #7a5c0f;
}

.admission-note p {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.65;
}

.admission-aside {
  position: sticky;
  top: calc(var(--header-h) + 1.25rem);
}

.aside-card {
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  background: var(--green-900);
  color: var(--cream);
}

.aside-card h2 {
  margin: 0 0 0.5rem;
  color: var(--white);
  font-size: 1.2rem;
}

.aside-card p {
  margin: 0 0 1rem;
  font-size: 0.875rem;
  line-height: 1.7;
  color: rgba(248, 245, 233, 0.75);
}

.aside-card :deep(.eyebrow) {
  color: var(--gold-300);
}

.aside-card :deep(.eyebrow::before) {
  background: var(--pink-300);
}

.aside-card__actions {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.aside-card__hint {
  margin: 0.8rem 0 0;
  font-size: 0.75rem;
  color: rgba(248, 245, 233, 0.55);
}

@media (max-width: 900px) {
  .admission-layout {
    grid-template-columns: 1fr;
  }

  .admission-aside {
    position: static;
  }
}

@media (max-width: 600px) {
  .admission-grid,
  .learning-list {
    grid-template-columns: 1fr;
  }
}
</style>
