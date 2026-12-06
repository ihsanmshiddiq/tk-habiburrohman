<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ContentFields from '@/components/admin/ContentFields.vue'
import ContentPreview from '@/components/admin/ContentPreview.vue'
import { getModule, singletonModules } from '@/config/modules'
import { isFirebaseConfigured } from '@/firebase'
import {
  deleteContent,
  getAdminDoc,
  getDraft,
  isSlugTaken,
  newContentId,
  publishContent,
  saveDraft,
  unpublishContent,
} from '@/services/content'
import { toFirestoreValues, toFormValues, validateFields } from '@/utils/contentFields'
import { useToast } from '@/composables/useToast'
import { formatDateTime } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const route = useRoute()
const router = useRouter()
const { notify } = useToast()

const config = computed(() =>
  route.params.page ? singletonModules[route.params.page] || null : getModule(route.params.module),
)
const isSingleton = computed(() => Boolean(route.params.page))
const isNew = computed(() => !isSingleton.value && route.params.id === 'new')

const docId = ref('')
const publishedDoc = ref(null)
const draftDoc = ref(null)
const form = ref({})
const errors = ref({})
const loading = ref(true)
const pageError = ref('')
const saving = ref(false)
const publishing = ref(false)
const deleting = ref(false)
const dialogKind = ref('')
const previewOnly = ref(false)
const mobileTab = ref('edit')
const device = ref('desktop')

let skipNextWatch = false

const isPublished = computed(() => publishedDoc.value?.status === 'published')
const status = computed(() => {
  if (!publishedDoc.value) return 'unpublished'
  if (!isPublished.value) return 'draft'
  return draftDoc.value ? 'changed' : 'published'
})

const backTo = computed(() =>
  isSingleton.value ? '/admin' : `/admin/konten/${route.params.module}`,
)

const publicHref = computed(() => {
  if (!isPublished.value || !config.value) return ''
  const collection = config.value.collection
  if (collection === 'programs' && form.value.slug) return `/program/${form.value.slug}`
  if (collection === 'activities' && form.value.slug) return `/kegiatan/${form.value.slug}`
  if (collection === 'pages') return '/tentang-kami'
  if (collection === 'admission') return '/pendaftaran'
  if (collection === 'facilities') return '/fasilitas'
  if (collection === 'gallery') return '/galeri'
  if (collection === 'faqs') return '/faq'
  if (collection === 'announcements' || collection === 'highlights') return '/'
  return ''
})

const dialogTitle = computed(() =>
  dialogKind.value === 'delete' ? 'Hapus konten?' : 'Tarik konten dari publik?',
)
const dialogMessage = computed(() => {
  if (dialogKind.value === 'delete') {
    return 'Konten beserta draft akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.'
  }
  return 'Konten tidak akan tampil di website. Versi terakhir yang pernah terbit tetap disimpan dan dapat diterbitkan kembali.'
})

async function replaceToDoc() {
  if (!isNew.value) return
  skipNextWatch = true
  await router.replace({
    name: 'admin-content-editor',
    params: { module: route.params.module, id: docId.value },
  })
}

async function loadEditor() {
  loading.value = true
  pageError.value = ''
  errors.value = {}
  dialogKind.value = ''
  if (!config.value) {
    router.replace({ name: 'admin-dashboard' })
    return
  }
  setSeo({ title: `${config.value.label} · Admin`, noindex: true })
  if (!isFirebaseConfigured) {
    pageError.value = 'Firebase belum dikonfigurasi. Isi file .env lalu muat ulang halaman.'
    loading.value = false
    return
  }

  try {
    if (isSingleton.value) {
      docId.value = config.value.id
      const [published, draft] = await Promise.all([
        getAdminDoc(config.value.collection, config.value.id),
        getDraft(config.value.collection, config.value.id),
      ])
      publishedDoc.value = published
      draftDoc.value = draft
    } else if (isNew.value) {
      docId.value = newContentId(config.value.collection)
      publishedDoc.value = null
      draftDoc.value = null
    } else {
      docId.value = route.params.id
      const [published, draft] = await Promise.all([
        getAdminDoc(config.value.collection, docId.value),
        getDraft(config.value.collection, docId.value),
      ])
      publishedDoc.value = published
      draftDoc.value = draft
    }
    const source = draftDoc.value?.data || publishedDoc.value || {}
    form.value = toFormValues(config.value.fields, source)
  } catch (err) {
    pageError.value = err.message || 'Konten gagal dimuat.'
  } finally {
    loading.value = false
  }
}

async function runValidation() {
  if (!config.value) return false
  const nextErrors = validateFields(config.value.fields, form.value)
  const slugField = config.value.fields.find((field) => field.type === 'slug')
  if (slugField && form.value[slugField.key]) {
    try {
      const taken = await isSlugTaken(
        config.value.collection,
        form.value[slugField.key],
        docId.value,
      )
      if (taken) nextErrors[slugField.key] = 'Slug sudah digunakan konten lain.'
    } catch {
      /* validasi slug diabaikan bila permintaan gagal */
    }
  }
  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}

async function onSaveDraft() {
  if (!(await runValidation())) {
    notify('Lengkapi field yang wajib diisi terlebih dahulu.', 'error')
    return
  }
  saving.value = true
  try {
    const payload = toFirestoreValues(config.value.fields, form.value)
    await saveDraft(config.value.collection, docId.value, payload)
    draftDoc.value = { data: payload, updatedAt: new Date() }
    notify('Draft tersimpan. Konten publik belum berubah.', 'success')
    await replaceToDoc()
  } catch (err) {
    notify(err.message || 'Gagal menyimpan draft.', 'error')
  } finally {
    saving.value = false
  }
}

async function onPublish() {
  if (!(await runValidation())) {
    notify('Periksa kembali field yang wajib diisi.', 'error')
    return
  }
  publishing.value = true
  const wasPublished = isPublished.value
  try {
    const payload = toFirestoreValues(config.value.fields, form.value)
    await publishContent(config.value.collection, docId.value, payload, publishedDoc.value)
    publishedDoc.value = { id: docId.value, ...payload, status: 'published' }
    draftDoc.value = null
    notify(wasPublished ? 'Perubahan berhasil diterbitkan.' : 'Konten berhasil diterbitkan.', 'success')
    await replaceToDoc()
  } catch (err) {
    notify(err.message || 'Gagal menerbitkan konten.', 'error')
  } finally {
    publishing.value = false
  }
}

async function onConfirmDialog() {
  if (dialogKind.value === 'delete') {
    deleting.value = true
    try {
      await deleteContent(config.value.collection, docId.value)
      notify('Konten berhasil dihapus.', 'success')
      router.push(backTo.value)
    } catch (err) {
      notify(err.message || 'Gagal menghapus konten.', 'error')
    } finally {
      deleting.value = false
      dialogKind.value = ''
    }
    return
  }

  try {
    await unpublishContent(config.value.collection, docId.value)
    publishedDoc.value = { ...publishedDoc.value, status: 'draft' }
    notify('Konten ditarik dari publik dan disimpan sebagai draft.', 'info')
  } catch (err) {
    notify(err.message || 'Gagal menarik konten.', 'error')
  } finally {
    dialogKind.value = ''
  }
}

watch(
  () => route.fullPath,
  () => {
    if (skipNextWatch) {
      skipNextWatch = false
      return
    }
    previewOnly.value = false
    mobileTab.value = 'edit'
    loadEditor()
  },
  { immediate: true },
)

watch(dialogKind, (value) => {
  if (!value) deleting.value = false
})
</script>

<template>
  <div class="editor">
    <LoadingState v-if="loading" label="Memuat editor…" />
    <ErrorState
      v-else-if="pageError"
      :message="pageError"
      title="Editor tidak dapat dimuat"
      @retry="loadEditor"
    />

    <template v-else-if="config">
      <div class="editor__header">
        <RouterLink :to="backTo" class="editor__back">
          <AppIcon name="arrow-left" :size="15" />
          Kembali
        </RouterLink>

        <div class="editor__heading">
          <h2 class="editor__title">{{ isNew ? `Tambah ${config.label}` : config.label }}</h2>
          <StatusBadge :status="status" />
          <span v-if="draftDoc && publishedDoc" class="editor__draft-note">
            Draft terakhir: {{ formatDateTime(draftDoc.updatedAt) || 'belum disimpan' }}
          </span>
        </div>

        <div class="editor__actions">
          <AppButton variant="secondary" size="sm" :loading="saving" @click="onSaveDraft">
            <AppIcon name="save" :size="15" />
            Simpan Draft
          </AppButton>
          <AppButton
            variant="secondary"
            size="sm"
            class="editor__preview-toggle"
            :aria-pressed="previewOnly"
            @click="previewOnly = !previewOnly"
          >
            <AppIcon name="eye" :size="15" />
            {{ previewOnly ? 'Kembali Edit' : 'Pratinjau' }}
          </AppButton>
          <AppButton size="sm" :loading="publishing" @click="onPublish">
            <AppIcon name="check" :size="15" />
            {{ isPublished ? 'Terbitkan Perubahan' : 'Terbitkan' }}
          </AppButton>
        </div>
      </div>

      <div class="editor__tabs" role="tablist" aria-label="Tampilan editor">
        <button
          type="button"
          role="tab"
          :aria-selected="mobileTab === 'edit'"
          class="editor__tab"
          :class="{ 'is-active': mobileTab === 'edit' }"
          @click="mobileTab = 'edit'"
        >
          Editor
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="mobileTab === 'preview'"
          class="editor__tab"
          :class="{ 'is-active': mobileTab === 'preview' }"
          @click="mobileTab = 'preview'"
        >
          Pratinjau
        </button>
      </div>

      <div
        class="editor__body"
        :class="[
          { 'is-preview-only': previewOnly },
          `mobile-${mobileTab}`,
        ]"
      >
        <div class="editor__form">
          <div class="editor-card">
            <div class="editor-card__header">
              <h3>Detail konten</h3>
              <a v-if="publicHref" :href="publicHref" target="_blank" rel="noopener noreferrer" class="editor-card__link">
                Lihat halaman
                <AppIcon name="external" :size="14" />
              </a>
            </div>
            <ContentFields
              v-model="form"
              :fields="config.fields"
              :errors="errors"
            />
          </div>

          <div v-if="status === 'changed'" class="editor-notice editor-notice--draft">
            <AppIcon name="info" :size="17" />
            <p>
              Ada perubahan draft yang belum diterbitkan. Website publik masih memakai versi terakhir
              yang terbit.
            </p>
          </div>

          <div class="editor__footer">
            <AppButton variant="secondary" :loading="saving" @click="onSaveDraft">Simpan Draft</AppButton>
            <AppButton :loading="publishing" @click="onPublish">
              {{ isPublished ? 'Terbitkan Perubahan' : 'Terbitkan' }}
            </AppButton>
          </div>

          <div class="editor__danger">
            <button
              v-if="isPublished"
              type="button"
              class="text-button"
              @click="dialogKind = 'unpublish'"
            >
              Tarik dari publik
            </button>
            <button v-if="!isSingleton" type="button" class="text-button text-button--danger" @click="dialogKind = 'delete'">
              Hapus konten
            </button>
          </div>
        </div>

        <div class="editor__preview">
          <div class="preview-toolbar">
            <div>
              <p class="preview-toolbar__title">Pratinjau langsung</p>
              <p class="preview-toolbar__hint">Termasuk perubahan draft yang belum diterbitkan.</p>
            </div>
            <div class="preview-toolbar__devices" role="group" aria-label="Ukuran pratinjau">
              <button
                type="button"
                class="device-button"
                :class="{ 'is-active': device === 'desktop' }"
                :aria-pressed="device === 'desktop'"
                @click="device = 'desktop'"
              >
                Desktop
              </button>
              <button
                type="button"
                class="device-button"
                :class="{ 'is-active': device === 'mobile' }"
                :aria-pressed="device === 'mobile'"
                @click="device = 'mobile'"
              >
                Mobile
              </button>
            </div>
          </div>
          <ContentPreview :type="config.preview" :data="form" :device="device" />
        </div>
      </div>

      <ConfirmDialog
        :open="Boolean(dialogKind)"
        :title="dialogTitle"
        :message="dialogMessage"
        :confirm-label="dialogKind === 'delete' ? 'Hapus permanen' : 'Tarik dari publik'"
        :loading="deleting"
        @confirm="onConfirmDialog"
        @cancel="dialogKind = ''"
      />
    </template>
  </div>
</template>

<style scoped>
.editor__header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem 1rem;
  margin-bottom: 1rem;
}

.editor__back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--muted);
}

.editor__back:hover {
  color: var(--green-700);
}

.editor__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}

.editor__title {
  margin: 0;
  font-size: 1.25rem;
}

.editor__draft-note {
  font-size: 0.68rem;
  color: var(--muted);
}

.editor__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.editor__tabs {
  display: none;
  gap: 0.25rem;
  padding: 0.2rem;
  margin-bottom: 0.75rem;
  border-radius: var(--radius-full);
  background: var(--cream-200);
  border: 1px solid var(--line);
}

.editor__tab {
  flex: 1;
  padding: 0.45rem;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.editor__tab.is-active {
  background: var(--white);
  color: var(--green-900);
  box-shadow: var(--shadow-sm);
}

.editor__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.02fr);
  gap: 1.1rem;
  align-items: start;
}

.editor__body.is-preview-only {
  grid-template-columns: minmax(0, 1fr);
}

.editor__body.is-preview-only .editor__form {
  display: none;
}

.editor__body.is-preview-only .editor__preview {
  max-width: 860px;
  width: 100%;
  margin-inline: auto;
}

.editor__form {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  min-width: 0;
}

.editor-card {
  padding: 1.1rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
}

.editor-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--cream-200);
}

.editor-card__header h3 {
  margin: 0;
  font-size: 0.9rem;
}

.editor-card__link {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--green-700);
}

.editor-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.75rem 0.85rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--gold-300);
  background: var(--gold-100);
  color: #7a5c0f;
}

.editor-notice p {
  margin: 0;
  font-size: 0.78rem;
  line-height: 1.55;
}

.editor__footer {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding: 0.9rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
}

.editor__danger {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  padding: 0 0.15rem;
}

.text-button {
  padding: 0;
  border: 0;
  background: none;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--muted);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.text-button:hover {
  color: var(--green-700);
}

.text-button--danger {
  color: var(--danger);
}

.editor__preview {
  position: sticky;
  top: 84px;
  min-width: 0;
}

.preview-toolbar {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.55rem;
}

.preview-toolbar__title {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--ink);
}

.preview-toolbar__hint {
  margin: 0.1rem 0 0;
  font-size: 0.68rem;
  color: var(--muted);
}

.preview-toolbar__devices {
  display: flex;
  gap: 0.2rem;
  padding: 0.2rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--line);
  background: var(--white);
}

.device-button {
  padding: 0.25rem 0.55rem;
  border: 0;
  border-radius: var(--radius-full);
  background: transparent;
  font-size: 0.66rem;
  font-weight: 600;
  color: var(--muted);
}

.device-button.is-active {
  background: var(--green-100);
  color: var(--green-800);
}

@media (max-width: 1050px) {
  .editor__tabs {
    display: flex;
  }

  .editor__body {
    grid-template-columns: 1fr;
  }

  .editor__body.mobile-edit .editor__preview {
    display: none;
  }

  .editor__body.mobile-preview .editor__form {
    display: none;
  }

  .editor__preview {
    position: static;
  }

  .editor__actions {
    width: 100%;
  }

  .editor__actions :deep(.btn) {
    flex: 1;
  }
}

@media (max-width: 520px) {
  .editor__footer :deep(.btn) {
    flex: 1;
  }

  .editor__footer {
    flex-wrap: wrap;
  }
}
</style>
