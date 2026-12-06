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

const programs = ref([])
const loading = ref(true)
const error = ref('')

async function loadPrograms() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    programs.value = await listPublished('programs')
  } catch (err) {
    error.value = err.message || 'Program gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Program' })
  loadPrograms()
})
</script>

<template>
  <div>
    <PageHero
      eyebrow="Program"
      title="Program belajar"
      description="Program yang dikelola dan diterbitkan langsung oleh admin sekolah."
    />

    <div class="container page-content">
      <LoadingState v-if="loading" label="Memuat program…" />
      <ErrorState v-else-if="error" :message="error" title="Program gagal dimuat" @retry="loadPrograms" />
      <div v-else-if="programs.length" class="program-grid">
        <ContentCard
          v-for="program in programs"
          :key="program.id"
          :item="program"
          kind="program"
          :to="`/program/${program.slug}`"
          ratio="16 / 10"
        />
      </div>
      <EmptyState
        v-else
        icon="book"
        title="Belum ada program yang dipublikasikan"
        description="Program akan tampil di sini setelah admin menerbitkannya dari dashboard."
      />
    </div>
  </div>
</template>

<style scoped>
.page-content {
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.program-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 900px) {
  .program-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .program-grid {
    grid-template-columns: 1fr;
  }
}
</style>
