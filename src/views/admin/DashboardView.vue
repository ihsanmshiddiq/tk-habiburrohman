<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import { contentModules, contentModuleOrder } from '@/config/modules'
import { isFirebaseConfigured } from '@/firebase'
import { listAdminDocs, listAllDrafts } from '@/services/content'
import { listMedia } from '@/services/media'
import { formatDateTime, truncate } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const loading = ref(true)
const error = ref('')

const collections = ref({})
const drafts = ref([])
const media = ref([])

const publishedCount = computed(() => {
  return Object.values(collections.value)
    .flat()
    .filter((doc) => doc.status === 'published').length
})

const draftCount = computed(() => drafts.value.length)

const stats = computed(() => [
  {
    label: 'Program',
    value: collections.value.programs?.length || 0,
    icon: 'book',
    to: '/admin/konten/programs',
  },
  {
    label: 'Kegiatan',
    value: collections.value.activities?.length || 0,
    icon: 'calendar',
    to: '/admin/konten/activities',
  },
  {
    label: 'Fasilitas',
    value: collections.value.facilities?.length || 0,
    icon: 'home',
    to: '/admin/konten/facilities',
  },
  {
    label: 'Foto galeri',
    value: collections.value.gallery?.length || 0,
    icon: 'image',
    to: '/admin/konten/gallery',
  },
  {
    label: 'Pengumuman',
    value: collections.value.announcements?.length || 0,
    icon: 'info',
    to: '/admin/konten/announcements',
  },
  {
    label: 'Terbit',
    value: publishedCount.value,
    icon: 'check',
    to: '/admin/konten/programs',
  },
  {
    label: 'Draft tersimpan',
    value: draftCount.value,
    icon: 'edit',
    to: '/admin/konten/programs',
  },
  {
    label: 'Media',
    value: media.value.length,
    icon: 'grid',
    to: '/admin/media',
  },
])

const recent = computed(() => {
  const items = []
  for (const key of contentModuleOrder) {
    const config = contentModules[key]
    for (const doc of collections.value[key] || []) {
      items.push({
        id: doc.id,
        collection: key,
        label: config.labelPlural,
        title: doc[config.titleField] || 'Tanpa judul',
        status: doc.status,
        time: doc.updatedAt || doc.createdAt || doc.date,
      })
    }
  }
  return items
    .sort((a, b) => {
      const timeA = a.time?.toMillis?.() ?? new Date(a.time || 0).getTime()
      const timeB = b.time?.toMillis?.() ?? new Date(b.time || 0).getTime()
      return (timeB || 0) - (timeA || 0)
    })
    .slice(0, 7)
})

const quickActions = [
  { label: 'Tambah program', to: '/admin/konten/programs/new', icon: 'book' },
  { label: 'Tambah kegiatan', to: '/admin/konten/activities/new', icon: 'calendar' },
  { label: 'Unggah media', to: '/admin/media', icon: 'upload' },
  { label: 'Pengaturan website', to: '/admin/pengaturan', icon: 'settings' },
]

async function loadDashboard() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    error.value = 'Firebase belum dikonfigurasi. Isi file .env terlebih dahulu.'
    return
  }
  try {
    const result = {}
    await Promise.all(
      contentModuleOrder.map(async (key) => {
        result[key] = await listAdminDocs(contentModules[key].collection)
      }),
    )
    collections.value = result
    drafts.value = await listAllDrafts()
    media.value = await listMedia()
  } catch (err) {
    error.value = err.message || 'Data dashboard gagal dimuat.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  setSeo({ title: 'Dashboard', noindex: true })
  loadDashboard()
})
</script>

<template>
  <div class="dashboard">
    <LoadingState v-if="loading" label="Memuat ringkasan dashboard…" />
    <ErrorState v-else-if="error" :message="error" title="Dashboard gagal dimuat" @retry="loadDashboard" />

    <template v-else>
      <section class="welcome">
        <div class="welcome__glow" aria-hidden="true"></div>
        <div>
          <p class="welcome__eyebrow">Ringkasan</p>
          <h2 class="welcome__title">Selamat datang di dashboard sekolah</h2>
          <p class="welcome__text">
            Kelola seluruh konten dan foto website. Perubahan draft tidak akan tampil ke publik
            sampai diterbitkan.
          </p>
          <div class="welcome__actions">
            <AppButton to="/" target="_blank" variant="white" size="sm" external>
              <AppIcon name="external" :size="15" />
              Lihat website
            </AppButton>
            <AppButton to="/admin/media" variant="accent" size="sm">
              <AppIcon name="upload" :size="15" />
              Media Library
            </AppButton>
          </div>
        </div>
        <img
          src="/logo-tk-habiburrohman.png"
          alt=""
          class="welcome__logo"
          width="120"
          height="120"
          aria-hidden="true"
        />
      </section>

      <section class="stats" aria-label="Statistik konten">
        <RouterLink v-for="stat in stats" :key="stat.label" :to="stat.to" class="stat">
          <span class="stat__icon" aria-hidden="true"><AppIcon :name="stat.icon" :size="18" /></span>
          <span class="stat__value">{{ stat.value }}</span>
          <span class="stat__label">{{ stat.label }}</span>
        </RouterLink>
      </section>

      <div class="dashboard__grid">
        <section class="panel">
          <div class="panel__header">
            <h2 class="panel__title">Aktivitas terbaru</h2>
            <span class="panel__hint">Berdasarkan pembaruan konten</span>
          </div>

          <ul v-if="recent.length" class="recent">
            <li v-for="item in recent" :key="`${item.collection}-${item.id}`">
              <RouterLink :to="`/admin/konten/${item.collection}/${item.id}`" class="recent__item">
                <span class="recent__icon" aria-hidden="true"><AppIcon name="file" :size="16" /></span>
                <span class="recent__body">
                  <span class="recent__label">{{ item.label }}</span>
                  <span class="recent__title">{{ truncate(item.title, 60) }}</span>
                  <span class="recent__time">{{ formatDateTime(item.time) || 'Baru saja' }}</span>
                </span>
                <StatusBadge :status="item.status === 'published' ? 'published' : 'draft'" />
              </RouterLink>
            </li>
          </ul>
          <p v-else class="panel__empty">Belum ada konten. Mulai dengan menambahkan program atau kegiatan.</p>
        </section>

        <section class="panel">
          <div class="panel__header">
            <h2 class="panel__title">Aksi cepat</h2>
          </div>
          <div class="quick-actions">
            <RouterLink v-for="action in quickActions" :key="action.to" :to="action.to" class="quick">
              <span class="quick__icon" aria-hidden="true"><AppIcon :name="action.icon" :size="17" /></span>
              {{ action.label }}
              <AppIcon name="arrow-up-right" :size="15" class="quick__arrow" />
            </RouterLink>
          </div>
          <div class="panel__note">
            <AppIcon name="info" :size="16" />
            <p>Konten baru tersimpan sebagai draft hingga Anda menekan tombol Terbitkan.</p>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<style scoped>
.welcome {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: clamp(1.5rem, 3vw, 2.25rem);
  border-radius: var(--radius-xl);
  background: linear-gradient(120deg, var(--green-800), var(--green-950));
  color: var(--cream);
  margin-bottom: 1.25rem;
}

.welcome__glow {
  position: absolute;
  right: 5%;
  top: -60%;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(229, 184, 63, 0.2), transparent 65%);
}

.welcome__eyebrow {
  margin: 0 0 0.4rem;
  font-family: var(--font-heading);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.welcome__title {
  margin: 0 0 0.45rem;
  color: var(--white);
  font-size: clamp(1.35rem, 2.6vw, 1.8rem);
}

.welcome__text {
  margin: 0 0 1.1rem;
  max-width: 56ch;
  font-size: 0.875rem;
  line-height: 1.7;
  color: rgba(248, 245, 233, 0.75);
}

.welcome__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.welcome__actions:hover {
  cursor: pointer;
}

.welcome__logo {
  position: relative;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: var(--white);
  padding: 4px;
  flex-shrink: 0;
  opacity: 0.95;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.stat {
  display: grid;
  grid-template-columns: auto 1fr;
  grid-template-rows: auto auto;
  column-gap: 0.65rem;
  align-items: center;
  padding: 0.95rem 1rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink);
  transition:
    border-color 0.2s var(--ease),
    transform 0.2s var(--ease);
}

.stat:hover {
  border-color: var(--green-200);
  transform: translateY(-2px);
  color: var(--ink);
}

.stat__icon {
  grid-row: 1 / 3;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 11px;
  background: var(--green-50);
  color: var(--green-700);
}

.stat__value {
  font-family: var(--font-heading);
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 1.1;
  color: var(--green-900);
}

.stat__label {
  font-size: 0.72rem;
  color: var(--muted);
}

.dashboard__grid {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
  gap: 1rem;
}

.panel {
  padding: 1.25rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
}

.panel__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.9rem;
}

.panel__title {
  margin: 0;
  font-size: 1rem;
}

.panel__hint {
  font-size: 0.72rem;
  color: var(--muted);
}

.panel__empty {
  margin: 0;
  padding: 1.5rem 0;
  font-size: 0.875rem;
  color: var(--muted);
}

.recent {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.recent__item {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.15rem;
  border-top: 1px solid var(--cream-200);
  color: var(--ink);
}

.recent li:first-child .recent__item {
  border-top: 0;
}

.recent__item:hover {
  color: var(--green-700);
}

.recent__icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 9px;
  background: var(--cream-200);
  color: var(--green-700);
}

.recent__body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
  line-height: 1.35;
}

.recent__label {
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--muted);
}

.recent__title {
  font-size: 0.85rem;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent__time {
  font-size: 0.68rem;
  color: var(--muted);
}

.quick-actions {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.quick {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.7rem 0.8rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--cream-300);
  background: var(--cream);
  font-size: 0.83rem;
  font-weight: 500;
  color: var(--ink);
}

.quick:hover {
  border-color: var(--green-200);
  background: var(--green-50);
  color: var(--green-800);
}

.quick__icon {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--white);
  color: var(--green-700);
}

.quick__arrow {
  margin-left: auto;
  color: var(--muted);
}

.panel__note {
  display: flex;
  gap: 0.5rem;
  align-items: flex-start;
  margin-top: 0.9rem;
  padding: 0.65rem 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--gold-100);
  border: 1px solid var(--gold-300);
  color: #7a5c0f;
}

.panel__note p {
  margin: 0;
  font-size: 0.75rem;
  line-height: 1.5;
}

@media (max-width: 1100px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dashboard__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .welcome__logo {
    display: none;
  }

  .stats {
    gap: 0.5rem;
  }

  .stat {
    padding: 0.8rem;
  }
}
</style>
