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
import GalleryLightbox from '@/components/public/GalleryLightbox.vue'
import { isFirebaseConfigured } from '@/firebase'
import { findPublishedBySlug } from '@/services/content'
import { formatDate, paragraphs, truncate } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const route = useRoute()

const activity = ref(null)
const loading = ref(true)
const error = ref('')

const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const activityParagraphs = computed(() => paragraphs(activity.value?.description || ''))
const photos = computed(() => {
  const images = Array.isArray(activity.value?.images) ? activity.value.images : []
  return images.map((url, index) => ({
    imageUrl: url,
    title: `${activity.value?.title || 'Kegiatan'} — foto ${index + 1}`,
    imageAlt: activity.value?.thumbnailAlt || activity.value?.title,
    category: 'Kegiatan',
  }))
})

function openPhoto(index) {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

async function loadActivity() {
  loading.value = true
  error.value = ''
  activity.value = null
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    const found = await findPublishedBySlug('activities', route.params.slug)
    activity.value = found
    if (found) {
      setSeo({
        title: found.title,
        description: truncate(found.description, 160),
        image: found.thumbnailUrl,
      })
    }
  } catch (err) {
    error.value = err.message || 'Kegiatan gagal dimuat.'
  } finally {
    loading.value = false
  }
}

watch(
  () => route.params.slug,
  () => {
    loadActivity()
    window.scrollTo({ top: 0 })
  },
  { immediate: true },
)
</script>

<template>
  <div>
    <PageHero
      v-if="activity"
      eyebrow="Kegiatan"
      :title="activity.title"
      back-to="/kegiatan"
      back-label="Semua kegiatan"
    />

    <div class="container detail-page">
      <LoadingState v-if="loading" label="Memuat kegiatan…" />
      <ErrorState v-else-if="error" :message="error" title="Kegiatan gagal dimuat" @retry="loadActivity" />
      <EmptyState
        v-else-if="!activity"
        icon="calendar"
        title="Kegiatan tidak ditemukan"
        description="Kegiatan yang Anda cari tidak tersedia atau belum dipublikasikan."
      >
        <AppButton to="/kegiatan" variant="secondary">Lihat semua kegiatan</AppButton>
      </EmptyState>

      <article v-else class="activity-detail">
        <p class="activity-detail__date">
          <AppIcon name="calendar" :size="16" />
          {{ formatDate(activity.date) }}
        </p>

        <SmartImage
          :src="activity.thumbnailUrl || activity.images?.[0] || ''"
          :alt="activity.thumbnailAlt || activity.title"
          ratio="16 / 9"
          rounded="var(--radius-lg)"
          eager
        />

        <div class="activity-detail__body">
          <p v-for="(paragraph, index) in activityParagraphs" :key="index">{{ paragraph }}</p>
          <p v-if="!activityParagraphs.length" class="activity-detail__empty">
            Deskripsi kegiatan belum ditambahkan.
          </p>
        </div>

        <section v-if="photos.length" class="activity-gallery">
          <h2 class="activity-gallery__title">Foto kegiatan</h2>
          <div class="activity-gallery__grid">
            <button
              v-for="(photo, index) in photos"
              :key="photo.imageUrl"
              type="button"
              class="activity-gallery__item"
              @click="openPhoto(index)"
            >
              <SmartImage :src="photo.imageUrl" :alt="photo.imageAlt" ratio="1 / 1" hide-label />
              <span class="activity-gallery__zoom" aria-hidden="true">
                <AppIcon name="eye" :size="16" />
              </span>
              <span class="sr-only">Buka foto {{ index + 1 }}</span>
            </button>
          </div>
        </section>

        <div class="activity-actions">
          <AppButton to="/kegiatan" variant="secondary">
            <AppIcon name="arrow-left" :size="16" />
            Semua kegiatan
          </AppButton>
          <AppButton to="/pendaftaran">Informasi Pendaftaran</AppButton>
        </div>
      </article>
    </div>

    <GalleryLightbox
      :items="photos"
      :open="lightboxOpen"
      :index="lightboxIndex"
      @update:index="lightboxIndex = $event"
      @close="lightboxOpen = false"
    />
  </div>
</template>

<style scoped>
.detail-page {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.activity-detail {
  max-width: 900px;
  margin-inline: auto;
}

.activity-detail__date {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin: 0 0 1rem;
  padding: 0.35rem 0.75rem;
  border-radius: var(--radius-full);
  background: var(--green-100);
  color: var(--green-800);
  font-family: var(--font-heading);
  font-size: 0.78rem;
  font-weight: 600;
}

.activity-detail__body {
  padding-top: 1.6rem;
  max-width: 72ch;
}

.activity-detail__body p {
  margin: 0 0 1.1rem;
  color: var(--ink-soft);
  line-height: 1.85;
}

.activity-detail__empty {
  color: var(--muted);
  font-style: italic;
}

.activity-gallery {
  margin-top: 2rem;
  padding-top: 1.75rem;
  border-top: 1px solid var(--cream-300);
}

.activity-gallery__title {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.activity-gallery__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.75rem;
}

.activity-gallery__item {
  position: relative;
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--cream-200);
}

.activity-gallery__item :deep(.smart-image) {
  transition: transform 0.3s var(--ease);
}

.activity-gallery__item:hover :deep(.smart-image) {
  transform: scale(1.04);
}

.activity-gallery__zoom {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--green-800);
  opacity: 0;
  transition: opacity 0.2s var(--ease);
}

.activity-gallery__item:hover .activity-gallery__zoom,
.activity-gallery__item:focus-visible .activity-gallery__zoom {
  opacity: 1;
}

.activity-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.6rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--cream-300);
}

@media (max-width: 640px) {
  .activity-gallery__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
