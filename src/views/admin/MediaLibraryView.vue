<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import AppInput from '@/components/common/AppInput.vue'
import AppTextarea from '@/components/common/AppTextarea.vue'
import FormField from '@/components/common/FormField.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import { isFirebaseConfigured } from '@/firebase'
import { addMediaRecord, deleteMediaRecord, findMediaUsage, listMedia, updateMediaRecord } from '@/services/media'
import { uploadSchoolImage, validateImage } from '@/services/storage'
import { useToast } from '@/composables/useToast'
import { formatBytes, formatDateTime } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const { notify } = useToast()

const media = ref([])
const loading = ref(true)
const error = ref('')
const search = ref('')
const viewMode = ref('grid')
const fileInput = ref(null)
const uploading = ref(false)
const uploadStatus = ref('')

const editTarget = ref(null)
const editForm = ref({ caption: '', alt: '' })
const savingEdit = ref(false)

const deleteTarget = ref(null)
const deleteUsage = ref([])
const checkingUsage = ref(false)
const deleting = ref(false)

const filtered = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return media.value
  return media.value.filter((item) =>
    [item.name, item.caption, item.alt].filter(Boolean).join(' ').toLowerCase().includes(term),
  )
})

const deleteMessage = computed(() => {
  if (!deleteTarget.value) return ''
  if (deleteUsage.value.length) {
    return `Media ini masih dipakai pada ${deleteUsage.value
      .map((usage) => `${usage.label} (${usage.count})`)
      .join(', ')}. Menghapus media dapat membuat gambar tidak tampil pada konten tersebut.`
  }
  return 'Media ini akan dihapus dari daftar. File aslinya tetap tersimpan di Cloudinary dan bisa dibersihkan lewat dashboard Cloudinary.'
})

async function loadMedia() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    error.value = 'Firebase belum dikonfigurasi. Isi file .env lalu muat ulang halaman.'
    return
  }
  try {
    media.value = await listMedia()
  } catch (err) {
    error.value = err.message || 'Media gagal dimuat.'
  } finally {
    loading.value = false
  }
}

function pickFiles() {
  fileInput.value?.click()
}

async function onFilesChange(event) {
  const files = Array.from(event.target.files || [])
  event.target.value = ''
  if (!files.length) return

  const validFiles = files.filter((file) => {
    const invalid = validateImage(file)
    if (invalid) notify(`${file.name}: ${invalid}`, 'error')
    return !invalid
  })
  if (!validFiles.length) return

  uploading.value = true
  let uploadedCount = 0
  let index = 0
  for (const file of validFiles) {
    index += 1
    uploadStatus.value = `Mengunggah ${index}/${validFiles.length}…`
    try {
      const result = await uploadSchoolImage(file, 'media')
      await addMediaRecord({ ...result, name: file.name })
      uploadedCount += 1
    } catch (err) {
      notify(err.message || `Gagal mengunggah ${file.name}.`, 'error')
    }
  }
  uploading.value = false
  uploadStatus.value = ''
  if (uploadedCount) {
    notify(`${uploadedCount} media berhasil diunggah.`, 'success')
    loadMedia()
  }
}

function openEdit(item) {
  editTarget.value = item
  editForm.value = { caption: item.caption || '', alt: item.alt || '' }
}

async function saveEdit() {
  if (!editTarget.value) return
  savingEdit.value = true
  try {
    await updateMediaRecord(editTarget.value.id, {
      caption: editForm.value.caption.trim(),
      alt: editForm.value.alt.trim(),
    })
    notify('Metadata media diperbarui.', 'success')
    editTarget.value = null
    loadMedia()
  } catch (err) {
    notify(err.message || 'Gagal memperbarui media.', 'error')
  } finally {
    savingEdit.value = false
  }
}

async function requestDelete(item) {
  checkingUsage.value = true
  try {
    deleteUsage.value = await findMediaUsage(item.url)
  } catch {
    deleteUsage.value = []
  } finally {
    checkingUsage.value = false
    deleteTarget.value = item
  }
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteMediaRecord(deleteTarget.value)
    notify('Media berhasil dihapus.', 'success')
    deleteTarget.value = null
    loadMedia()
  } catch (err) {
    notify(err.message || 'Gagal menghapus media.', 'error')
  } finally {
    deleting.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Media Library', noindex: true })
  loadMedia()
})
</script>

<template>
  <div class="media-page">
    <div class="media-header">
      <div>
        <p class="media-header__eyebrow">Media</p>
        <h2 class="media-header__title">Media Library</h2>
        <p class="media-header__description">
          Unggah dan kelola foto website. Format JPEG, PNG, atau WebP dengan ukuran maksimal 5 MB.
        </p>
      </div>
      <div class="media-header__actions">
        <AppButton variant="secondary" size="sm" :disabled="uploading" @click="pickFiles">
          <AppIcon name="upload" :size="15" />
          {{ uploading ? 'Mengunggah…' : 'Unggah media' }}
        </AppButton>
        <input
          ref="fileInput"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          class="sr-only"
          @change="onFilesChange"
        />
      </div>
    </div>

    <div class="toolbar">
      <div class="toolbar__search">
        <AppInput
          v-model="search"
          icon="search"
          placeholder="Cari nama, caption, atau alt text…"
          aria-label="Cari media"
        />
      </div>
      <div class="toolbar__view" role="group" aria-label="Tampilan media">
        <button
          type="button"
          class="view-button"
          :class="{ 'is-active': viewMode === 'grid' }"
          :aria-pressed="viewMode === 'grid'"
          title="Tampilan grid"
          @click="viewMode = 'grid'"
        >
          <AppIcon name="grid" :size="16" />
        </button>
        <button
          type="button"
          class="view-button"
          :class="{ 'is-active': viewMode === 'list' }"
          :aria-pressed="viewMode === 'list'"
          title="Tampilan daftar"
          @click="viewMode = 'list'"
        >
          <AppIcon name="list" :size="16" />
        </button>
      </div>
    </div>

    <p v-if="uploading" class="upload-progress" role="status">{{ uploadStatus }}</p>

    <LoadingState v-if="loading" label="Memuat media…" />
    <ErrorState v-else-if="error" :message="error" title="Media gagal dimuat" @retry="loadMedia" />

    <EmptyState
      v-else-if="!media.length"
      icon="image"
      title="Media Library masih kosong"
      description="Unggah foto pertama untuk digunakan pada program, kegiatan, fasilitas, atau galeri."
    >
      <AppButton :disabled="uploading" @click="pickFiles">
        <AppIcon name="upload" :size="16" />
        Unggah media
      </AppButton>
    </EmptyState>

    <EmptyState
      v-else-if="!filtered.length"
      icon="search"
      title="Media tidak ditemukan"
      description="Coba kata kunci pencarian lain."
    >
      <AppButton variant="secondary" @click="search = ''">Reset pencarian</AppButton>
    </EmptyState>

    <div v-else :class="viewMode === 'grid' ? 'media-grid' : 'media-list'">
      <article v-for="item in filtered" :key="item.id" class="media-card">
        <div class="media-card__preview">
          <SmartImage :src="item.url" :alt="item.alt || item.name" ratio="4 / 3" rounded="var(--radius-sm)" hide-label />
          <div class="media-card__actions">
            <button type="button" title="Edit metadata" aria-label="Edit metadata" @click="openEdit(item)">
              <AppIcon name="edit" :size="15" />
            </button>
            <button
              type="button"
              class="is-danger"
              title="Hapus media"
              aria-label="Hapus media"
              :disabled="checkingUsage"
              @click="requestDelete(item)"
            >
              <AppIcon name="trash" :size="15" />
            </button>
          </div>
        </div>
        <div class="media-card__body">
          <p class="media-card__name">{{ item.name || 'Tanpa nama file' }}</p>
          <p v-if="item.caption" class="media-card__caption">{{ item.caption }}</p>
          <p class="media-card__meta">
            <span>{{ formatBytes(item.size) }}</span>
            <span v-if="item.createdAt">· {{ formatDateTime(item.createdAt) }}</span>
          </p>
        </div>
      </article>
    </div>

    <Teleport to="body">
      <div v-if="editTarget" class="modal" role="dialog" aria-modal="true" aria-label="Edit metadata media">
        <div class="modal__backdrop" @click="editTarget = null"></div>
        <div class="modal__panel">
          <div class="modal__header">
            <h2>Edit metadata media</h2>
            <button type="button" aria-label="Tutup" @click="editTarget = null">
              <AppIcon name="close" :size="18" />
            </button>
          </div>
          <p class="modal__filename">{{ editTarget.name }}</p>
          <div class="modal__body">
            <FormField label="Caption" html-for="media-caption" hint="Ditampilkan pada galeri bila digunakan.">
              <AppInput id="media-caption" v-model="editForm.caption" />
            </FormField>
            <FormField label="Alt text" html-for="media-alt" hint="Deskripsi gambar untuk aksesibilitas.">
              <AppTextarea id="media-alt" v-model="editForm.alt" :rows="3" />
            </FormField>
          </div>
          <div class="modal__actions">
            <AppButton variant="secondary" @click="editTarget = null">Batal</AppButton>
            <AppButton :loading="savingEdit" @click="saveEdit">Simpan</AppButton>
          </div>
        </div>
      </div>
    </Teleport>

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="Hapus media?"
      :message="deleteMessage"
      confirm-label="Hapus media"
      :loading="deleting"
      @confirm="confirmDelete"
      @cancel="deleteTarget = null"
    />
  </div>
</template>

<style scoped>
.media-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.1rem;
}

.media-header__eyebrow {
  margin: 0 0 0.2rem;
  font-family: var(--font-heading);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--green-600);
}

.media-header__title {
  margin: 0 0 0.25rem;
  font-size: 1.4rem;
}

.media-header__description {
  margin: 0;
  max-width: 62ch;
  font-size: 0.85rem;
  color: var(--muted);
}

.media-header__actions {
  display: flex;
  gap: 0.5rem;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}

.toolbar__search {
  flex: 1;
  max-width: 380px;
}

.toolbar__view {
  display: flex;
  gap: 0.2rem;
  padding: 0.2rem;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--white);
}

.view-button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--muted);
}

.view-button.is-active {
  background: var(--green-100);
  color: var(--green-800);
}

.upload-progress {
  margin: 0 0 0.75rem;
  font-size: 0.78rem;
  color: var(--green-700);
}

.media-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 0.75rem;
}

.media-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.media-card {
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
  overflow: hidden;
}

.media-list .media-card {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem;
}

.media-card__preview {
  position: relative;
}

.media-list .media-card__preview {
  width: 88px;
  flex-shrink: 0;
}

.media-card__actions {
  position: absolute;
  top: 0.35rem;
  right: 0.35rem;
  display: flex;
  gap: 0.2rem;
  opacity: 0;
  transition: opacity 0.2s var(--ease);
}

.media-card:hover .media-card__actions,
.media-card:focus-within .media-card__actions {
  opacity: 1;
}

.media-card__actions button {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 0;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.94);
  color: var(--green-800);
  box-shadow: var(--shadow-sm);
}

.media-card__actions .is-danger {
  color: var(--danger);
}

.media-card__body {
  padding: 0.65rem 0.7rem 0.8rem;
  min-width: 0;
}

.media-list .media-card__body {
  padding: 0;
  flex: 1;
}

.media-card__name {
  margin: 0 0 0.15rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.media-card__caption {
  margin: 0 0 0.15rem;
  font-size: 0.72rem;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.media-card__meta {
  display: flex;
  gap: 0.3rem;
  margin: 0;
  font-size: 0.66rem;
  color: var(--muted);
}

.modal {
  position: fixed;
  inset: 0;
  z-index: 120;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.modal__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(16, 44, 21, 0.45);
  backdrop-filter: blur(2px);
}

.modal__panel {
  position: relative;
  width: min(100%, 440px);
  padding: 1.35rem;
  border-radius: var(--radius-lg);
  background: var(--white);
  box-shadow: var(--shadow-lg);
}

.modal__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.modal__header h2 {
  margin: 0;
  font-size: 1.05rem;
}

.modal__header button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 7px;
  background: var(--cream-200);
  color: var(--ink-soft);
}

.modal__filename {
  margin: 0.3rem 0 1rem;
  font-size: 0.72rem;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal__body {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  margin-top: 1.1rem;
}

@media (max-width: 700px) {
  .media-header {
    flex-direction: column;
  }

  .toolbar {
    flex-direction: column;
    align-items: stretch;
  }

  .toolbar__search {
    max-width: none;
  }

  .toolbar__view {
    align-self: flex-end;
  }
}
</style>
