<script setup>
import { computed, onMounted, ref } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageHero from '@/components/public/PageHero.vue'
import GalleryLightbox from '@/components/public/GalleryLightbox.vue'
import { isFirebaseConfigured } from '@/firebase'
import { listPublished } from '@/services/content'
import { setSeo } from '@/utils/seo'

const photos = ref([])
const loading = ref(true)
const error = ref('')
const activeCategory = ref('Semua')
const lightboxOpen = ref(false)
const lightboxIndex = ref(0)

const categories = computed(() => {
  const values = photos.value.map((photo) => photo.category).filter(Boolean)
  return ['Semua', ...new Set(values)]
})

const filtered = computed(() => {
  if (activeCategory.value === 'Semua') return photos.value
  return photos.value.filter((photo) => photo.category === activeCategory.value)
})

async function loadGallery() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    photos.value = await listPublished('gallery')
  } catch (err) {
    error.value = err.message || 'Galeri gagal dimuat.'
  } finally {
    loading.value = false
  }
}

function selectCategory(category) {
  activeCategory.value = category
}

function openPhoto(index) {
  lightboxIndex.value = index
  lightboxOpen.value = true
}

onMounted(() => {
  setSeo({ title: 'Galeri' })
  loadGallery()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Galeri"
      title="Galeri sekolah"
      description="Kumpulan foto kegiatan dan suasana sekolah."
    />

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat galeri…" />
      <ErrorState v-else-if="error" :message="error" title="Galeri gagal dimuat" @retry="loadGallery" />

      <template v-else-if="photos.length">
        <div class="filters" role="group" aria-label="Filter kategori galeri">
          <button
            v-for="category in categories"
            :key="category"
            type="button"
            class="filter"
            :class="{ 'is-active': activeCategory === category }"
            :aria-pressed="activeCategory === category"
            @click="selectCategory(category)"
          >
            {{ category }}
          </button>
        </div>

        <div class="gallery">
          <button
            v-for="(photo, index) in filtered"
            :key="photo.id"
            type="button"
            class="gallery__item"
            @click="openPhoto(index)"
          >
            <SmartImage
              :src="photo.imageUrl"
              :alt="photo.imageAlt || photo.title"
              ratio="1 / 1"
              rounded="var(--radius-md)"
              hide-label
            />
            <span class="gallery__overlay" aria-hidden="true">
              <AppIcon name="eye" :size="18" />
            </span>
            <span class="gallery__caption">
              <span class="gallery__title">{{ photo.title }}</span>
              <span v-if="photo.category" class="gallery__category">{{ photo.category }}</span>
            </span>
          </button>
        </div>
      </template>

      <EmptyState
        v-else
        icon="image"
        title="Galeri masih kosong"
        description="Foto akan tampil di sini setelah admin mengunggah dan menerbitkannya melalui Media Library."
      />
    </div>

    <GalleryLightbox
      :items="filtered"
      :open="lightboxOpen"
      :index="lightboxIndex"
      @update:index="lightboxIndex = $event"
      @close="lightboxOpen = false"
    />
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 1.75rem;
}

.filter {
  padding: 0.45rem 0.9rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink-soft);
  font-family: var(--font-heading);
  font-size: 0.8rem;
  font-weight: 600;
  transition:
    background-color 0.2s var(--ease),
    color 0.2s var(--ease),
    border-color 0.2s var(--ease);
}

.filter:hover {
  border-color: var(--green-300, var(--green-200));
  color: var(--green-800);
}

.filter.is-active {
  background: var(--green-700);
  border-color: var(--green-700);
  color: var(--white);
}

.gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.gallery__item {
  position: relative;
  padding: 0;
  border: 0;
  background: transparent;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.gallery__item :deep(.smart-image) {
  transition: transform 0.35s var(--ease);
}

.gallery__item:hover :deep(.smart-image) {
  transform: scale(1.04);
}

.gallery__overlay {
  position: absolute;
  top: 0.65rem;
  right: 0.65rem;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--green-800);
  opacity: 0;
  transition: opacity 0.2s var(--ease);
}

.gallery__item:hover .gallery__overlay,
.gallery__item:focus-visible .gallery__overlay {
  opacity: 1;
}

.gallery__caption {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 2rem 0.85rem 0.75rem;
  background: linear-gradient(180deg, transparent, rgba(16, 44, 21, 0.78));
  text-align: left;
  opacity: 0;
  transition: opacity 0.2s var(--ease);
}

.gallery__item:hover .gallery__caption,
.gallery__item:focus-visible .gallery__caption {
  opacity: 1;
}

.gallery__title {
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--white);
  line-height: 1.4;
}

.gallery__category {
  font-size: 0.66rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--gold-300);
}

@media (max-width: 860px) {
  .gallery {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .gallery {
    gap: 0.55rem;
  }
}

@media (hover: none) {
  .gallery__caption,
  .gallery__overlay {
    opacity: 1;
  }
}
</style>
