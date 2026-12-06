<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import ContentFields from '@/components/admin/ContentFields.vue'
import { siteSettingsFields, defaultSiteSettings } from '@/config/settings'
import { isFirebaseConfigured } from '@/firebase'
import { fetchSiteSettings, saveSiteSettings } from '@/services/site'
import { loadSiteSettings } from '@/composables/useSiteSettings'
import { useToast } from '@/composables/useToast'
import { toFirestoreValues, toFormValues, validateFields } from '@/utils/contentFields'
import { setSeo } from '@/utils/seo'

const { notify } = useToast()

const groups = [
  {
    title: 'Identitas sekolah',
    description: 'Nama, tagline, logo, dan deskripsi singkat yang tampil di header serta footer.',
    keys: ['schoolName', 'tagline', 'description', 'logoUrl', 'faviconUrl'],
  },
  {
    title: 'Kontak & jam operasional',
    description: 'Informasi kontak resmi. Nomor WhatsApp dipakai untuk tombol CTA pendaftaran.',
    keys: ['whatsapp', 'email', 'address', 'hours'],
  },
  {
    title: 'Media sosial & peta',
    description: 'Tautan media sosial resmi dan URL peta. Isi peta hanya jika lokasi sudah dikonfirmasi.',
    keys: ['instagram', 'facebook', 'youtube', 'mapsEmbedUrl'],
  },
  {
    title: 'Footer & SEO',
    description: 'Teks footer dan metadata SEO default untuk halaman publik.',
    keys: ['footerText', 'seoTitle', 'seoDescription'],
  },
]

const form = ref({})
const errors = ref({})
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const savedAt = ref('')

function fieldsForGroup(group) {
  return group.keys
    .map((key) => siteSettingsFields.find((field) => field.key === key))
    .filter(Boolean)
}

const canSave = computed(() => !loading.value && !error.value)

async function loadSettings() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    error.value = 'Firebase belum dikonfigurasi. Isi file .env lalu muat ulang halaman.'
    return
  }
  try {
    const data = await fetchSiteSettings()
    form.value = toFormValues(siteSettingsFields, { ...defaultSiteSettings, ...(data || {}) })
  } catch (err) {
    error.value = err.message || 'Pengaturan gagal dimuat.'
  } finally {
    loading.value = false
  }
}

async function onSave() {
  errors.value = validateFields(siteSettingsFields, form.value)
  if (Object.keys(errors.value).length) {
    notify('Periksa field yang wajib diisi.', 'error')
    return
  }
  saving.value = true
  try {
    await saveSiteSettings(toFirestoreValues(siteSettingsFields, form.value))
    await loadSiteSettings(true)
    savedAt.value = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    notify('Pengaturan website disimpan.', 'success')
  } catch (err) {
    notify(err.message || 'Gagal menyimpan pengaturan.', 'error')
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Pengaturan Website', noindex: true })
  loadSettings()
})
</script>

<template>
  <div class="settings">
    <div class="settings__header">
      <div>
        <p class="settings__eyebrow">Pengaturan</p>
        <h2 class="settings__title">Pengaturan Website</h2>
        <p class="settings__description">
          Kelola identitas sekolah, kontak, media sosial, footer, dan SEO. Perubahan langsung tampil
          di website setelah disimpan.
        </p>
      </div>
      <div class="settings__actions">
        <a href="/" target="_blank" rel="noopener noreferrer" class="settings__site-link">
          <AppIcon name="external" :size="15" />
          Lihat website
        </a>
        <AppButton :loading="saving" :disabled="!canSave" @click="onSave">Simpan Pengaturan</AppButton>
      </div>
    </div>

    <LoadingState v-if="loading" label="Memuat pengaturan…" />
    <ErrorState
      v-else-if="error"
      :message="error"
      title="Pengaturan gagal dimuat"
      @retry="loadSettings"
    />

    <template v-else>
      <div class="settings__grid">
        <section v-for="group in groups" :key="group.title" class="settings-card">
          <div class="settings-card__header">
            <h3>{{ group.title }}</h3>
            <p>{{ group.description }}</p>
          </div>
          <ContentFields
            v-model="form"
            :fields="fieldsForGroup(group)"
            :errors="errors"
          />
        </section>
      </div>

      <div class="settings__footer">
        <p v-if="savedAt" class="settings__saved">
          <AppIcon name="check" :size="15" />
          Tersimpan pukul {{ savedAt }}
        </p>
        <p v-else class="settings__note">
          Nomor WhatsApp dan alamat akan tampil pada tombol CTA serta halaman kontak.
        </p>
        <AppButton :loading="saving" @click="onSave">Simpan Pengaturan</AppButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.settings__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.15rem;
}

.settings__eyebrow {
  margin: 0 0 0.2rem;
  font-family: var(--font-heading);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--green-600);
}

.settings__title {
  margin: 0 0 0.25rem;
  font-size: 1.4rem;
}

.settings__description {
  margin: 0;
  max-width: 68ch;
  font-size: 0.85rem;
  color: var(--muted);
  line-height: 1.6;
}

.settings__actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.settings__site-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--green-700);
}

.settings__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  align-items: start;
}

.settings-card {
  padding: 1.15rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
}

.settings-card__header {
  margin-bottom: 1rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--cream-200);
}

.settings-card__header h3 {
  margin: 0 0 0.2rem;
  font-size: 0.95rem;
}

.settings-card__header p {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.55;
  color: var(--muted);
}

.settings__footer {
  position: sticky;
  bottom: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(8px);
}

.settings__saved {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  font-size: 0.78rem;
  color: var(--green-700);
}

.settings__note {
  margin: 0;
  font-size: 0.75rem;
  color: var(--muted);
}

@media (max-width: 960px) {
  .settings__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .settings__actions {
    width: 100%;
    justify-content: space-between;
  }
}
</style>
