<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import AppInput from '@/components/common/AppInput.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { getModule } from '@/config/modules'
import { isFirebaseConfigured } from '@/firebase'
import { deleteContent, listAdminDocs, listDrafts } from '@/services/content'
import { useToast } from '@/composables/useToast'
import { formatDateTime, truncate } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const route = useRoute()
const router = useRouter()
const { notify } = useToast()

const config = computed(() => getModule(route.params.module))
const rows = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')
const statusFilter = ref('all')
const deleteTarget = ref(null)
const deleting = ref(false)

function rowTitle(row) {
  return (config.value && row.data[config.value.titleField]) || 'Tanpa judul'
}

function rowSubtitle(row) {
  if (!config.value) return ''
  const value = row.data[config.value.subtitleField] || row.data.slug || ''
  return truncate(String(value).replace(/\s+/g, ' '), 110)
}

function rowImage(row) {
  return row.data.imageUrl || row.data.thumbnailUrl || ''
}

const counts = computed(() => ({
  all: rows.value.length,
  published: rows.value.filter((row) => row.status === 'published').length,
  changed: rows.value.filter((row) => row.status === 'changed').length,
  unpublished: rows.value.filter((row) => row.status === 'unpublished').length,
}))

const statusTabs = computed(() => [
  { value: 'all', label: 'Semua', count: counts.value.all },
  { value: 'published', label: 'Terbit', count: counts.value.published },
  { value: 'changed', label: 'Perubahan draft', count: counts.value.changed },
  { value: 'unpublished', label: 'Belum terbit', count: counts.value.unpublished },
])

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  return rows.value.filter((row) => {
    if (statusFilter.value !== 'all' && row.status !== statusFilter.value) return false
    if (!term) return true
    const haystack = [
      rowTitle(row),
      row.data.slug,
      row.data.category,
      row.data.description,
      row.data.answer,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
    return haystack.includes(term)
  })
})

const hasRows = computed(() => rows.value.length > 0)

function publicHref(row) {
  if (!row.published || row.published.status !== 'published') return ''
  const data = row.data
  if (config.value?.collection === 'programs' && data.slug) return `/program/${data.slug}`
  if (config.value?.collection === 'activities' && data.slug) return `/kegiatan/${data.slug}`
  if (config.value?.collection === 'facilities') return '/fasilitas'
  if (config.value?.collection === 'gallery') return '/galeri'
  if (config.value?.collection === 'faqs') return '/faq'
  if (config.value?.collection === 'announcements') return '/'
  if (config.value?.collection === 'highlights') return '/'
  return ''
}

function requestDelete(row) {
  deleteTarget.value = row
}

async function confirmDelete() {
  if (!deleteTarget.value || !config.value) return
  deleting.value = true
  try {
    await deleteContent(config.value.collection, deleteTarget.value.id)
    rows.value = rows.value.filter((row) => row.id !== deleteTarget.value.id)
    notify(`${config.value.label} berhasil dihapus.`, 'success')
    deleteTarget.value = null
  } catch (err) {
    notify(err.message || 'Gagal menghapus konten.', 'error')
  } finally {
    deleting.value = false
  }
}

async function loadRows() {
  if (!config.value) return
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    error.value = 'Firebase belum dikonfigurasi. Isi file .env lalu muat ulang halaman.'
    return
  }
  try {
    const [publishedDocs, draftDocs] = await Promise.all([
      listAdminDocs(config.value.collection),
      listDrafts(config.value.collection),
    ])
    const publishedMap = new Map(publishedDocs.map((item) => [item.id, item]))
    const draftMap = new Map(draftDocs.map((item) => [item.id, item.data]))
    const ids = new Set([...publishedMap.keys(), ...draftMap.keys()])

    rows.value = [...ids]
      .map((id) => {
        const published = publishedMap.get(id) || null
        const draft = draftMap.get(id) || null
        return {
          id,
          published,
          draft,
          data: draft || published || {},
          status: !published ? 'unpublished' : draft ? 'changed' : 'published',
        }
      })
      .sort((a, b) => {
        if (config.value.sortMode === 'date') {
          const timeA = a.data.date?.toMillis?.() ?? 0
          const timeB = b.data.date?.toMillis?.() ?? 0
          return timeB - timeA
        }
        const orderA = Number(a.data.sortOrder ?? 0)
        const orderB = Number(b.data.sortOrder ?? 0)
        return orderA - orderB
      })
  } catch (err) {
    error.value = err.message || 'Konten gagal dimuat.'
  } finally {
    loading.value = false
  }
}

watch(
  config,
  (value) => {
    if (!value) {
      router.replace({ name: 'admin-dashboard' })
      return
    }
    setSeo({ title: `${value.labelPlural} · Admin`, noindex: true })
    search.value = ''
    statusFilter.value = 'all'
    loadRows()
  },
  { immediate: true },
)
</script>

<template>
  <div v-if="config" class="module">
    <div class="module__header">
      <div>
        <p class="module__eyebrow">Konten</p>
        <h2 class="module__title">{{ config.labelPlural }}</h2>
        <p class="module__description">{{ config.description }}</p>
      </div>
      <AppButton :to="`/admin/konten/${route.params.module}/new`">
        <AppIcon name="plus" :size="16" />
        Tambah {{ config.label }}
      </AppButton>
    </div>

    <div class="toolbar">
      <div class="toolbar__search">
        <AppInput v-model="search" icon="search" placeholder="Cari konten…" aria-label="Cari konten" />
      </div>
      <div class="toolbar__tabs" role="group" aria-label="Filter status publikasi">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="tab"
          :class="{ 'is-active': statusFilter === tab.value }"
          :aria-pressed="statusFilter === tab.value"
          @click="statusFilter = tab.value"
        >
          {{ tab.label }}
          <span class="tab__count">{{ tab.count }}</span>
        </button>
      </div>
    </div>

    <LoadingState v-if="loading" label="Memuat daftar konten…" />
    <ErrorState v-else-if="error" :message="error" title="Konten gagal dimuat" @retry="loadRows" />

    <EmptyState
      v-else-if="!hasRows"
      icon="file"
      :title="`Belum ada ${config.labelPlural.toLowerCase()}`"
      description="Konten baru otomatis tersimpan sebagai draft dan belum tampil ke publik sampai diterbitkan."
    >
      <AppButton :to="`/admin/konten/${route.params.module}/new`">
        <AppIcon name="plus" :size="16" />
        Tambah {{ config.label }}
      </AppButton>
    </EmptyState>

    <EmptyState
      v-else-if="!filtered.length"
      icon="search"
      title="Tidak ada hasil"
      description="Coba ubah kata kunci pencarian atau filter status."
    >
      <AppButton variant="secondary" @click="search = ''; statusFilter = 'all'">Reset filter</AppButton>
    </EmptyState>

    <ul v-else class="rows">
      <li v-for="row in filtered" :key="row.id" class="row">
        <div v-if="rowImage(row)" class="row__thumb">
          <SmartImage :src="rowImage(row)" alt="" ratio="1 / 1" rounded="var(--radius-sm)" hide-label />
        </div>
        <div v-else class="row__thumb row__thumb--empty" aria-hidden="true">
          <AppIcon name="image" :size="18" />
        </div>

        <div class="row__main">
          <p class="row__title">{{ rowTitle(row) }}</p>
          <p v-if="rowSubtitle(row)" class="row__subtitle">{{ rowSubtitle(row) }}</p>
          <p class="row__meta">
            <StatusBadge :status="row.status" />
            <span v-if="row.data.updatedAt" class="row__time">
              Diperbarui {{ formatDateTime(row.data.updatedAt) }}
            </span>
          </p>
        </div>

        <div class="row__actions">
          <a
            v-if="publicHref(row)"
            :href="publicHref(row)"
            class="icon-button"
            target="_blank"
            rel="noopener noreferrer"
            title="Lihat di website"
            aria-label="Lihat di website"
          >
            <AppIcon name="external" :size="16" />
          </a>
          <RouterLink
            :to="`/admin/konten/${route.params.module}/${row.id}`"
            class="icon-button"
            title="Edit konten"
            aria-label="Edit konten"
          >
            <AppIcon name="edit" :size="16" />
          </RouterLink>
          <button
            type="button"
            class="icon-button icon-button--danger"
            title="Hapus konten"
            aria-label="Hapus konten"
            @click="requestDelete(row)"
          >
            <AppIcon name="trash" :size="16" />
          </button>
        </div>
      </li>
    </ul>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Hapus konten?"
      :message="`Konten “${deleteTarget ? rowTitle(deleteTarget) : ''}” akan dihapus permanen, termasuk draft yang tersimpan. Tindakan ini tidak dapat dibatalkan.`"
      confirm-label="Hapus permanen"
      :loading="deleting"
      @confirm="confirmDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.module__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.module__eyebrow {
  margin: 0 0 0.2rem;
  font-family: var(--font-heading);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--green-600);
}

.module__title {
  margin: 0 0 0.25rem;
  font-size: 1.4rem;
}

.module__description {
  margin: 0;
  font-size: 0.85rem;
  color: var(--muted);
  max-width: 62ch;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.toolbar__search {
  flex: 1;
  min-width: 220px;
  max-width: 340px;
}

.toolbar__tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  padding: 0.25rem;
  border-radius: var(--radius-full);
  background: var(--cream-200);
  border: 1px solid var(--line);
}

.tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem 0.7rem;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--muted);
  font-size: 0.74rem;
  font-weight: 600;
}

.tab:hover {
  color: var(--green-800);
}

.tab.is-active {
  background: var(--white);
  color: var(--green-900);
  box-shadow: var(--shadow-sm);
}

.tab__count {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding-inline: 4px;
  border-radius: var(--radius-full);
  background: var(--cream-200);
  font-size: 0.65rem;
  color: var(--muted);
}

.tab.is-active .tab__count {
  background: var(--green-100);
  color: var(--green-700);
}

.rows {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.7rem 0.85rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
  transition: border-color 0.2s var(--ease);
}

.row:hover {
  border-color: var(--green-200);
}

.row__thumb {
  width: 56px;
  height: 56px;
  flex-shrink: 0;
}

.row__thumb--empty {
  display: grid;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--cream-200);
  color: var(--muted);
}

.row__main {
  flex: 1;
  min-width: 0;
}

.row__title {
  margin: 0 0 0.1rem;
  font-family: var(--font-heading);
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row__subtitle {
  margin: 0 0 0.3rem;
  font-size: 0.75rem;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
}

.row__time {
  font-size: 0.68rem;
  color: var(--muted);
}

.row__actions {
  display: flex;
  gap: 0.25rem;
  flex-shrink: 0;
}

.icon-button {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink-soft);
}

.icon-button:hover {
  border-color: var(--green-300, var(--green-200));
  background: var(--green-50);
  color: var(--green-800);
}

.icon-button--danger:hover {
  border-color: #ecd2d2;
  background: var(--danger-soft);
  color: var(--danger);
}

@media (max-width: 700px) {
  .module__header {
    flex-direction: column;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar__search {
    max-width: none;
  }

  .row {
    align-items: flex-start;
  }

  .row__thumb {
    width: 46px;
    height: 46px;
  }

  .row__actions {
    flex-direction: column;
  }
}
</style>
