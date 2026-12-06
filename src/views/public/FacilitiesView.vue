<script setup>
import { onMounted, ref } from 'vue'
import SmartImage from '@/components/common/SmartImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import PageHero from '@/components/public/PageHero.vue'
import { isFirebaseConfigured } from '@/firebase'
import { listPublished } from '@/services/content'
import { setSeo } from '@/utils/seo'

const facilities = ref([])
const loading = ref(true)
const error = ref('')

async function loadFacilities() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    facilities.value = await listPublished('facilities')
  } catch (err) {
    error.value = err.message || 'Fasilitas gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Fasilitas' })
  loadFacilities()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Fasilitas"
      title="Fasilitas sekolah"
      description="Sarana dan prasarana yang mendukung kegiatan belajar."
    />

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat fasilitas…" />
      <ErrorState
        v-else-if="error"
        :message="error"
        title="Fasilitas gagal dimuat"
        @retry="loadFacilities"
      />
      <div v-else-if="facilities.length" class="facility-grid">
        <article v-for="facility in facilities" :key="facility.id" class="facility-card">
          <SmartImage
            :src="facility.imageUrl || ''"
            :alt="facility.imageAlt || facility.name"
            ratio="4 / 3"
            rounded="var(--radius-md)"
            hide-label
          />
          <div class="facility-card__body">
            <h2 class="facility-card__title">{{ facility.name }}</h2>
            <p class="facility-card__text">{{ facility.description }}</p>
          </div>
        </article>
      </div>
      <EmptyState
        v-else
        icon="home"
        title="Belum ada fasilitas yang dipublikasikan"
        description="Fasilitas sekolah akan tampil di sini setelah admin menambahkannya."
      />
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.facility-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.25rem;
}

.facility-card {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 0.65rem 0.65rem 1.35rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
  box-shadow: var(--shadow-sm);
}

.facility-card__body {
  padding-inline: 0.7rem;
}

.facility-card__title {
  margin: 0 0 0.35rem;
  font-size: 1.15rem;
}

.facility-card__text {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.7;
  color: var(--muted);
  white-space: pre-line;
}

@media (max-width: 760px) {
  .facility-grid {
    grid-template-columns: 1fr;
  }
}
</style>
