<script setup>
import { onMounted, ref } from 'vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ContentCard from '@/components/public/ContentCard.vue'
import PageHero from '@/components/public/PageHero.vue'
import { isFirebaseConfigured } from '@/firebase'
import { listPublished } from '@/services/content'
import { setSeo } from '@/utils/seo'

const activities = ref([])
const loading = ref(true)
const error = ref('')

async function loadActivities() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    activities.value = await listPublished('activities')
  } catch (err) {
    error.value = err.message || 'Kegiatan gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Kegiatan' })
  loadActivities()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Kegiatan"
      title="Kegiatan sekolah"
      description="Dokumentasi kegiatan belajar dan aktivitas sekolah."
    />

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat kegiatan…" />
      <ErrorState
        v-else-if="error"
        :message="error"
        title="Kegiatan gagal dimuat"
        @retry="loadActivities"
      />
      <div v-else-if="activities.length" class="activity-grid">
        <ContentCard
          v-for="activity in activities"
          :key="activity.id"
          :item="activity"
          kind="activity"
          :to="`/kegiatan/${activity.slug}`"
          ratio="16 / 10"
        />
      </div>
      <EmptyState
        v-else
        icon="calendar"
        title="Belum ada kegiatan yang dipublikasikan"
        description="Kegiatan akan tampil di sini setelah admin menerbitkannya dari dashboard."
      />
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.activity-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 900px) {
  .activity-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .activity-grid {
    grid-template-columns: 1fr;
  }
}
</style>
