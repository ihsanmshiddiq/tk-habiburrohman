<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ContentPlaceholder from '@/components/public/ContentPlaceholder.vue'
import PageHero from '@/components/public/PageHero.vue'
import { isFirebaseConfigured } from '@/firebase'
import { getPublishedDoc } from '@/services/content'
import { paragraphs, splitLines } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const about = ref(null)
const loading = ref(true)
const error = ref('')

const introParagraphs = computed(() => paragraphs(about.value?.intro || ''))
const historyParagraphs = computed(() => paragraphs(about.value?.history || ''))
const missionList = computed(() => splitLines(about.value?.mission || ''))
const learningList = computed(() => splitLines(about.value?.learning || ''))
const valuesList = computed(() => splitLines(about.value?.values || ''))

async function loadPage() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    about.value = await getPublishedDoc('pages', 'about')
    if (about.value?.title) {
      setSeo({
        title: about.value.title,
        description: introParagraphs.value[0]?.slice(0, 160),
        image: about.value.imageUrl,
      })
    }
  } catch (err) {
    error.value = err.message || 'Halaman gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Tentang Kami' })
  loadPage()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Profil Sekolah"
      :title="about?.title || 'Tentang Kami'"
      description="Mengenal lebih dekat TK TPA Habiburrohman — Islamic School."
    />

    <div class="container about-page">
      <LoadingState v-if="loading" label="Memuat profil sekolah…" />
      <ErrorState v-else-if="error" :message="error" @retry="loadPage" />
      <ContentPlaceholder
        v-else-if="!about"
        title="Halaman Tentang Kami belum diterbitkan"
        description="Profil, sejarah, visi, misi, dan nilai pendidikan akan tampil setelah admin mengisi lalu menerbitkan halaman ini dari dashboard."
      />

      <template v-else>
        <section class="profile">
          <div class="profile__media">
            <SmartImage
              :src="about.imageUrl || ''"
              :alt="about.imageAlt || 'Foto sekolah'"
              ratio="4 / 3"
              rounded="var(--radius-lg)"
            />
          </div>
          <div class="profile__copy">
            <p class="eyebrow">Profil</p>
            <h2 class="profile__title">Sekilas tentang sekolah</h2>
            <template v-if="introParagraphs.length">
              <p v-for="(paragraph, index) in introParagraphs" :key="index" class="profile__text">
                {{ paragraph }}
              </p>
            </template>
            <p v-else class="profile__text profile__text--muted">
              Profil sekolah belum ditambahkan oleh admin.
            </p>
          </div>
        </section>

        <section v-if="historyParagraphs.length" class="block">
          <div class="block__header">
            <p class="eyebrow">Sejarah</p>
            <h2>Perjalanan sekolah</h2>
          </div>
          <div class="prose">
            <p v-for="(paragraph, index) in historyParagraphs" :key="index">{{ paragraph }}</p>
          </div>
        </section>

        <section v-if="about.vision || missionList.length" class="block">
          <div class="vision-grid" :class="{ 'vision-grid--single': !missionList.length }">
            <article v-if="about.vision" class="vision-card">
              <span class="vision-card__icon" aria-hidden="true"><AppIcon name="star" :size="20" /></span>
              <h2>{{ missionList.length ? 'Visi' : 'Visi & Misi' }}</h2>
              <p>{{ about.vision }}</p>
            </article>
            <article v-if="missionList.length" class="vision-card vision-card--pink">
              <span class="vision-card__icon" aria-hidden="true"><AppIcon name="leaf" :size="20" /></span>
              <h2>Misi</h2>
              <ul class="vision-card__list">
                <li v-for="mission in missionList" :key="mission">{{ mission }}</li>
              </ul>
            </article>
          </div>
        </section>

        <section v-if="learningList.length" class="block">
          <div class="block__header">
            <p class="eyebrow">Pembelajaran</p>
            <h2>Materi pembelajaran</h2>
          </div>
          <ul class="values">
            <li v-for="(item, index) in learningList" :key="item" class="value">
              <span class="value__index">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ item }}
            </li>
          </ul>
        </section>

        <section v-if="valuesList.length" class="block">
          <div class="block__header">
            <p class="eyebrow">Nilai Pendidikan</p>
            <h2>Nilai yang kami tanamkan</h2>
          </div>
          <ul class="values">
            <li v-for="(value, index) in valuesList" :key="value" class="value">
              <span class="value__index">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ value }}
            </li>
          </ul>
        </section>

        <div class="about-cta">
          <div>
            <h2>Ingin mengenal sekolah lebih dekat?</h2>
            <p>Lihat informasi pendaftaran atau hubungi admin sekolah.</p>
          </div>
          <div class="about-cta__actions">
            <AppButton to="/pendaftaran">Pendaftaran</AppButton>
            <AppButton to="/kontak" variant="secondary">Kontak</AppButton>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.about-page {
  padding-bottom: 1rem;
}

.profile {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
  padding-bottom: clamp(2.5rem, 5vw, 4rem);
  border-bottom: 1px solid var(--cream-300);
}

.profile__title {
  margin: 0 0 1rem;
  font-size: clamp(1.6rem, 3.2vw, 2.2rem);
}

.profile__text {
  margin: 0 0 1rem;
  color: var(--ink-soft);
  line-height: 1.8;
}

.profile__text--muted {
  color: var(--muted);
  font-style: italic;
}

.block {
  padding-block: clamp(2.25rem, 4.5vw, 3.5rem);
  border-bottom: 1px solid var(--cream-300);
}

.block__header {
  margin-bottom: 1.5rem;
}

.block__header h2 {
  margin: 0;
  font-size: clamp(1.5rem, 2.8vw, 2rem);
}

.vision-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.1rem;
}

.vision-grid--single {
  grid-template-columns: 1fr;
}

.vision-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  padding: clamp(1.5rem, 3vw, 2rem);
  border-radius: var(--radius-lg);
  border: 1px solid var(--green-200);
  background: linear-gradient(160deg, var(--green-50), var(--white));
}

.vision-card--pink {
  border-color: var(--pink-300);
  background: linear-gradient(160deg, var(--pink-100), var(--white));
}

.vision-card__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: var(--white);
  color: var(--green-700);
  border: 1px solid var(--green-200);
}

.vision-card--pink .vision-card__icon {
  color: #b06168;
  border-color: var(--pink-300);
}

.vision-card h2 {
  margin: 0.35rem 0 0;
  font-size: 1.15rem;
}

.vision-card p {
  margin: 0;
  color: var(--ink-soft);
  line-height: 1.75;
  white-space: pre-line;
}

.vision-card__list {
  margin: 0;
  padding-left: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  color: var(--ink-soft);
  font-size: 0.925rem;
  line-height: 1.65;
}

.values {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.value {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1rem 1.1rem;
  border-radius: var(--radius-md);
  background: var(--white);
  border: 1px solid var(--line);
  font-size: 0.925rem;
  color: var(--ink-soft);
  line-height: 1.6;
}

.value__index {
  font-family: var(--font-heading);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--gold-600);
  letter-spacing: 0.05em;
  padding-top: 0.15rem;
}

.about-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  margin-block: clamp(2.5rem, 5vw, 4rem);
  padding: clamp(1.5rem, 3.5vw, 2.25rem);
  border-radius: var(--radius-xl);
  background: var(--green-900);
  color: var(--cream);
}

.about-cta h2 {
  margin: 0 0 0.3rem;
  color: var(--white);
  font-size: clamp(1.25rem, 2.6vw, 1.6rem);
}

.about-cta p {
  margin: 0;
  font-size: 0.9rem;
  color: rgba(248, 245, 233, 0.75);
}

.about-cta__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

@media (max-width: 860px) {
  .profile {
    grid-template-columns: 1fr;
  }

  .vision-grid,
  .values {
    grid-template-columns: 1fr;
  }
}
</style>
