<script setup>
import { computed, onMounted, ref } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import LoadingState from '@/components/common/LoadingState.vue'
import ErrorState from '@/components/common/ErrorState.vue'
import SectionHeading from '@/components/public/SectionHeading.vue'
import ContentCard from '@/components/public/ContentCard.vue'
import ContentPlaceholder from '@/components/public/ContentPlaceholder.vue'
import GalleryLightbox from '@/components/public/GalleryLightbox.vue'
import { isFirebaseConfigured } from '@/firebase'
import { getPublishedDoc, listPublished } from '@/services/content'
import { loadSiteSettings, useSiteSettings } from '@/composables/useSiteSettings'
import { formatDate, paragraphs, whatsappLink } from '@/utils/format'
import { setSeo } from '@/utils/seo'

const { settings } = useSiteSettings()

const programs = ref([])
const activities = ref([])
const facilities = ref([])
const gallery = ref([])
const highlights = ref([])
const announcements = ref([])
const about = ref(null)

const loading = ref(true)
const error = ref('')

const galleryOpen = ref(false)
const galleryIndex = ref(0)

const introParagraphs = computed(() => paragraphs(about.value?.intro || ''))
const waUrl = computed(() =>
  whatsappLink(settings.value.whatsapp, "Assalamu'alaikum, saya ingin bertanya tentang pendaftaran."),
)
const totalContent = computed(
  () => programs.value.length + activities.value.length + facilities.value.length + gallery.value.length,
)

async function loadContent() {
  loading.value = true
  error.value = ''
  if (!isFirebaseConfigured) {
    loading.value = false
    return
  }
  try {
    const [programDocs, activityDocs, facilityDocs, galleryDocs, highlightDocs, announcementDocs, aboutDoc] =
      await Promise.all([
        listPublished('programs'),
        listPublished('activities'),
        listPublished('facilities'),
        listPublished('gallery'),
        listPublished('highlights'),
        listPublished('announcements'),
        getPublishedDoc('pages', 'about'),
      ])
    programs.value = programDocs
    activities.value = activityDocs
    facilities.value = facilityDocs
    gallery.value = galleryDocs
    highlights.value = highlightDocs
    announcements.value = announcementDocs
    about.value = aboutDoc
  } catch (err) {
    error.value = err.message || 'Konten gagal dimuat.'
  } finally {
    loading.value = false
  }
}

function openGallery(index) {
  galleryIndex.value = index
  galleryOpen.value = true
}

onMounted(async () => {
  await loadSiteSettings()
  setSeo({
    title: settings.value.seoTitle || '',
    description:
      settings.value.seoDescription ||
      settings.value.description ||
      'Website resmi TK Habiburrohman — Islamic School Kindergarten.',
    image: settings.value.logoUrl,
  })
  loadContent()
})
</script>

<template>
  <div>
    <section class="hero">
      <div class="hero__shapes" aria-hidden="true">
        <span class="hero__blob hero__blob--pink"></span>
        <span class="hero__blob hero__blob--gold"></span>
        <svg class="hero__sprig hero__sprig--left" viewBox="0 0 120 160" fill="none">
          <path d="M60 154C58 116 54 82 34 44" stroke="currentColor" stroke-width="1.4" opacity="0.45" />
          <path d="M52 92C32 88 20 74 18 54c20 4 32 18 34 38Z" stroke="currentColor" stroke-width="1.2" opacity="0.4" />
          <path d="M56 122c16-12 26-30 26-52-20 8-28 30-26 52Z" stroke="currentColor" stroke-width="1.2" opacity="0.4" />
        </svg>
        <svg class="hero__sprig hero__sprig--right" viewBox="0 0 120 160" fill="none">
          <path d="M60 154C62 116 66 82 86 44" stroke="currentColor" stroke-width="1.4" opacity="0.45" />
          <path d="M68 92c20-4 32-18 34-38-20 4-32 18-34 38Z" stroke="currentColor" stroke-width="1.2" opacity="0.4" />
          <path d="M64 122c-16-12-26-30-26-52 20 8 28 30 26 52Z" stroke="currentColor" stroke-width="1.2" opacity="0.4" />
        </svg>
      </div>

      <div class="container hero__grid">
        <div class="hero__copy">
          <p class="hero__eyebrow">
            <span class="hero__eyebrow-star" aria-hidden="true">
              <AppIcon name="star" :size="12" />
            </span>
            Islamic School Kindergarten
          </p>
          <h1 class="hero__title">{{ settings.schoolName || 'TK Habiburrohman' }}</h1>
          <p class="hero__tagline">{{ settings.tagline || 'Islamic School Kindergarten' }}</p>
          <p class="hero__description">
            {{
              settings.description ||
              'Website resmi TK Habiburrohman. Profil sekolah, program, kegiatan, fasilitas, galeri, dan informasi pendaftaran tersedia di sini.'
            }}
          </p>

          <div class="hero__actions">
            <AppButton to="/pendaftaran" size="lg">
              Informasi Pendaftaran
              <AppIcon name="arrow-right" :size="18" />
            </AppButton>
            <AppButton to="/tentang-kami" variant="secondary" size="lg">Tentang Sekolah</AppButton>
          </div>

          <dl v-if="totalContent" class="hero__stats">
            <div v-if="programs.length" class="hero__stat">
              <dt>{{ programs.length }}</dt>
              <dd>Program</dd>
            </div>
            <div v-if="activities.length" class="hero__stat">
              <dt>{{ activities.length }}</dt>
              <dd>Kegiatan</dd>
            </div>
            <div v-if="facilities.length" class="hero__stat">
              <dt>{{ facilities.length }}</dt>
              <dd>Fasilitas</dd>
            </div>
            <div v-if="gallery.length" class="hero__stat">
              <dt>{{ gallery.length }}</dt>
              <dd>Foto</dd>
            </div>
          </dl>
        </div>

        <div class="hero__visual">
          <div class="hero__frame">
            <span class="hero__frame-ring" aria-hidden="true"></span>
            <div class="hero__logo-wrap">
              <img
                :src="settings.logoUrl || '/logo-tk-habiburrohman.png'"
                alt="Logo TK Habiburrohman"
                class="hero__logo"
                width="260"
                height="260"
              />
            </div>
            <div class="hero__frame-caption">
              <span class="hero__frame-line" aria-hidden="true"></span>
              <span>Islamic School Kindergarten</span>
              <span class="hero__frame-line" aria-hidden="true"></span>
            </div>
            <div class="hero__leaf hero__leaf--left" aria-hidden="true">
              <AppIcon name="leaf" :size="22" />
            </div>
            <div class="hero__leaf hero__leaf--right" aria-hidden="true">
              <AppIcon name="leaf" :size="22" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="container">
      <LoadingState v-if="loading" label="Memuat konten sekolah…" />
      <div v-else-if="error" class="home-error">
        <ErrorState :message="error" title="Konten sekolah gagal dimuat" @retry="loadContent" />
      </div>
    </div>

    <template v-if="!loading && !error">
      <section v-if="announcements.length" class="section--tight announcements">
        <div class="container announcements__list">
          <article
            v-for="announcement in announcements.slice(0, 2)"
            :key="announcement.id"
            class="announcement"
          >
            <span class="announcement__icon" aria-hidden="true">
              <AppIcon name="info" :size="18" />
            </span>
            <div class="announcement__body">
              <p class="announcement__meta">
                Pengumuman
                <span v-if="announcement.date">· {{ formatDate(announcement.date) }}</span>
              </p>
              <h2 class="announcement__title">{{ announcement.title }}</h2>
              <p class="announcement__text">{{ announcement.body }}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="section about">
        <div class="container about__grid">
          <div class="about__media">
            <SmartImage
              :src="about?.imageUrl || ''"
              :alt="about?.imageAlt || 'Foto sekolah'"
              ratio="4 / 5"
              rounded="var(--radius-lg)"
            />
            <div class="about__badge">
              <AppIcon name="leaf" :size="18" />
              <span>Profil Sekolah</span>
            </div>
          </div>
          <div class="about__copy">
            <p class="eyebrow">Tentang Kami</p>
            <h2 class="about__title">{{ about?.title || 'Mengenal TK Habiburrohman' }}</h2>
            <template v-if="introParagraphs.length">
              <p v-for="(paragraph, index) in introParagraphs.slice(0, 2)" :key="index" class="about__text">
                {{ paragraph }}
              </p>
            </template>
            <ContentPlaceholder
              v-else
              title="Profil sekolah belum ditambahkan"
              description="Profil singkat sekolah akan tampil di beranda setelah diisi oleh admin melalui halaman Tentang Kami."
            />
            <AppButton to="/tentang-kami" variant="secondary" class="about__button">
              Baca Selengkapnya
              <AppIcon name="arrow-right" :size="16" />
            </AppButton>
          </div>
        </div>
      </section>

      <section class="section section--white">
        <div class="container">
          <SectionHeading
            eyebrow="Keunggulan"
            title="Keunggulan sekolah"
            description="Poin-poin keunggulan yang dikelola langsung oleh admin sekolah."
            align="center"
          />
          <div v-if="highlights.length" class="highlights">
            <article v-for="highlight in highlights" :key="highlight.id" class="highlight">
              <span class="highlight__icon" aria-hidden="true">
                <AppIcon :name="highlight.icon || 'leaf'" :size="22" />
              </span>
              <h3 class="highlight__title">{{ highlight.title }}</h3>
              <p class="highlight__text">{{ highlight.description }}</p>
            </article>
          </div>
          <EmptyState
            v-else
            compact
            icon="sparkles"
            title="Keunggulan sekolah belum ditambahkan"
            description="Tambahkan poin keunggulan dari dashboard admin agar tampil di bagian ini."
          />
        </div>
      </section>

      <section class="section">
        <div class="container">
          <SectionHeading eyebrow="Program" title="Program unggulan" description="Program belajar yang tersedia di sekolah.">
            <template #action>
              <AppButton to="/program" variant="ghost" size="sm">
                Semua program
                <AppIcon name="arrow-right" :size="15" />
              </AppButton>
            </template>
          </SectionHeading>
          <div v-if="programs.length" class="card-grid card-grid--3">
            <ContentCard
              v-for="program in programs.slice(0, 3)"
              :key="program.id"
              :item="program"
              kind="program"
              :to="`/program/${program.slug}`"
            />
          </div>
          <EmptyState
            v-else
            compact
            icon="book"
            title="Belum ada program yang dipublikasikan"
            description="Program akan tampil di sini setelah admin menerbitkan konten program."
          />
        </div>
      </section>

      <section class="section section--white">
        <div class="container">
          <SectionHeading eyebrow="Kegiatan" title="Kegiatan terbaru" description="Dokumentasi kegiatan sekolah.">
            <template #action>
              <AppButton to="/kegiatan" variant="ghost" size="sm">
                Semua kegiatan
                <AppIcon name="arrow-right" :size="15" />
              </AppButton>
            </template>
          </SectionHeading>
          <div v-if="activities.length" class="card-grid card-grid--3">
            <ContentCard
              v-for="activity in activities.slice(0, 3)"
              :key="activity.id"
              :item="activity"
              kind="activity"
              :to="`/kegiatan/${activity.slug}`"
            />
          </div>
          <EmptyState
            v-else
            compact
            icon="calendar"
            title="Belum ada kegiatan yang dipublikasikan"
            description="Kegiatan akan tampil di sini setelah admin menerbitkan konten kegiatan."
          />
        </div>
      </section>

      <section class="section">
        <div class="container">
          <SectionHeading
            eyebrow="Fasilitas"
            title="Fasilitas sekolah"
            description="Sarana pendukung kegiatan belajar."
          >
            <template #action>
              <AppButton to="/fasilitas" variant="ghost" size="sm">
                Lihat semua
                <AppIcon name="arrow-right" :size="15" />
              </AppButton>
            </template>
          </SectionHeading>
          <div v-if="facilities.length" class="card-grid card-grid--3">
            <ContentCard
              v-for="facility in facilities.slice(0, 3)"
              :key="facility.id"
              :item="facility"
              kind="facility"
            />
          </div>
          <EmptyState
            v-else
            compact
            icon="home"
            title="Belum ada fasilitas yang dipublikasikan"
            description="Fasilitas sekolah akan tampil di sini setelah admin menambahkannya."
          />
        </div>
      </section>

      <section class="section section--white">
        <div class="container">
          <SectionHeading eyebrow="Galeri" title="Momen di sekolah" description="Kumpulan foto kegiatan dan suasana sekolah.">
            <template #action>
              <AppButton to="/galeri" variant="ghost" size="sm">
                Buka galeri
                <AppIcon name="arrow-right" :size="15" />
              </AppButton>
            </template>
          </SectionHeading>
          <div v-if="gallery.length" class="gallery-preview">
            <button
              v-for="(photo, index) in gallery.slice(0, 6)"
              :key="photo.id"
              type="button"
              class="gallery-preview__item"
              @click="openGallery(index)"
            >
              <SmartImage :src="photo.imageUrl" :alt="photo.imageAlt || photo.title" ratio="1 / 1" hide-label />
              <span class="gallery-preview__zoom" aria-hidden="true">
                <AppIcon name="eye" :size="17" />
              </span>
              <span class="gallery-preview__caption">{{ photo.title }}</span>
            </button>
          </div>
          <EmptyState
            v-else
            compact
            icon="image"
            title="Galeri masih kosong"
            description="Foto sekolah akan tampil di sini setelah diunggah melalui Media Library."
          />
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="cta">
            <div class="cta__glow" aria-hidden="true"></div>
            <div class="cta__copy">
              <p class="cta__eyebrow">Pendaftaran</p>
              <h2 class="cta__title">Informasi pendaftaran siswa baru</h2>
              <p class="cta__text">
                Persyaratan, jadwal, dan alur pendaftaran dapat dilihat pada halaman pendaftaran.
                Untuk pertanyaan langsung, silakan hubungi admin sekolah.
              </p>
            </div>
            <div class="cta__actions">
              <AppButton to="/pendaftaran" variant="accent" size="lg">Lihat Pendaftaran</AppButton>
              <AppButton
                v-if="waUrl"
                :href="waUrl"
                external
                variant="white"
                size="lg"
              >
                <AppIcon name="whatsapp" :size="18" />
                WhatsApp
              </AppButton>
            </div>
            <span class="cta__stamp" aria-hidden="true">
              <AppIcon name="leaf" :size="64" />
            </span>
          </div>
        </div>
      </section>
    </template>

    <GalleryLightbox
      :items="gallery"
      :open="galleryOpen"
      :index="galleryIndex"
      @update:index="galleryIndex = $event"
      @close="galleryOpen = false"
    />
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding-block: clamp(2.5rem, 6vw, 5rem) clamp(2.5rem, 5vw, 4.5rem);
  background:
    radial-gradient(circle at 82% 18%, rgba(239, 160, 167, 0.18), transparent 42%),
    radial-gradient(circle at 12% 88%, rgba(229, 184, 63, 0.16), transparent 45%),
    var(--cream);
  border-bottom: 1px solid var(--cream-300);
}

.hero__shapes {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero__blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(4px);
}

.hero__blob--pink {
  width: 240px;
  height: 240px;
  top: -80px;
  right: 4%;
  background: rgba(239, 160, 167, 0.2);
}

.hero__blob--gold {
  width: 140px;
  height: 140px;
  bottom: 6%;
  right: 32%;
  background: rgba(229, 184, 63, 0.18);
}

.hero__sprig {
  position: absolute;
  bottom: 0;
  width: 110px;
  height: 150px;
  color: var(--green-600);
}

.hero__sprig--left {
  left: 2%;
  opacity: 0.5;
}

.hero__sprig--right {
  right: 3%;
  opacity: 0.4;
  transform: scaleX(-1);
}

.hero__grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: clamp(2rem, 5vw, 4rem);
  align-items: center;
}

.hero__copy {
  max-width: 560px;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.1rem;
  padding: 0.4rem 0.8rem 0.4rem 0.45rem;
  border-radius: var(--radius-full);
  background: rgba(255, 255, 255, 0.75);
  border: 1px solid var(--cream-300);
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--green-700);
}

.hero__eyebrow-star {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--gold-100);
  color: var(--gold-600);
}

.hero__title {
  margin: 0 0 0.4rem;
  font-size: clamp(2.4rem, 6vw, 4.2rem);
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--green-900);
}

.hero__tagline {
  margin: 0 0 1rem;
  font-family: var(--font-heading);
  font-size: clamp(0.95rem, 2vw, 1.15rem);
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--pink-500);
}

.hero__description {
  margin: 0 0 1.8rem;
  max-width: 52ch;
  font-size: 1rem;
  line-height: 1.75;
  color: var(--ink-soft);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
}

.hero__stats {
  display: flex;
  flex-wrap: wrap;
  gap: 1.75rem;
  margin: 2.2rem 0 0;
  padding-top: 1.5rem;
  border-top: 1px solid var(--cream-300);
}

.hero__stats div {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.hero__stats dt {
  font-family: var(--font-heading);
  font-size: 1.4rem;
  font-weight: 700;
  color: var(--green-800);
}

.hero__stats dd {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.hero__visual {
  display: flex;
  justify-content: center;
}

.hero__frame {
  position: relative;
  width: min(100%, 400px);
  padding: clamp(1.5rem, 3.5vw, 2.5rem) 1.5rem 1.75rem;
  border-radius: 210px 210px var(--radius-xl) var(--radius-xl);
  background:
    radial-gradient(circle at 50% 12%, rgba(229, 184, 63, 0.22), transparent 58%),
    linear-gradient(180deg, #fffdf5 0%, #fbf7e7 55%, #f5efd9 100%);
  border: 1px solid var(--cream-300);
  box-shadow: var(--shadow-lg);
  text-align: center;
}

.hero__frame-ring {
  position: absolute;
  inset: 14px;
  border-radius: inherit;
  border: 1px dashed rgba(39, 101, 44, 0.28);
  pointer-events: none;
}

.hero__logo-wrap {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: clamp(180px, 24vw, 250px);
  aspect-ratio: 1;
  margin: 0 auto 1.35rem;
  padding: 0.6rem;
  border-radius: 50%;
  background: var(--white);
  box-shadow:
    0 0 0 8px rgba(255, 255, 255, 0.65),
    0 22px 40px -24px rgba(27, 66, 32, 0.5);
}

.hero__logo {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
}

.hero__frame-caption {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  font-family: var(--font-heading);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--green-700);
}

.hero__frame-line {
  width: 26px;
  height: 1px;
  background: var(--gold-500);
}

.hero__leaf {
  position: absolute;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--white);
  color: var(--green-600);
  border: 1px solid var(--green-200);
  box-shadow: var(--shadow-sm);
}

.hero__leaf--left {
  left: -14px;
  bottom: 22%;
}

.hero__leaf--right {
  right: -12px;
  top: 28%;
}

.home-error {
  padding-block: 2rem;
}

.announcements {
  padding-top: 1.5rem;
}

.announcements__list {
  display: grid;
  gap: 0.75rem;
}

.announcement {
  display: flex;
  gap: 0.9rem;
  padding: 1.1rem 1.2rem;
  border-radius: var(--radius-md);
  border: 1px solid var(--gold-300);
  background: linear-gradient(180deg, #fffdf5, var(--gold-100));
}

.announcement__icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--white);
  color: var(--gold-600);
}

.announcement__meta {
  margin: 0 0 0.15rem;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8a6a12;
}

.announcement__title {
  margin: 0 0 0.2rem;
  font-size: 1rem;
}

.announcement__text {
  margin: 0;
  font-size: 0.875rem;
  color: var(--ink-soft);
  white-space: pre-line;
}

.about__grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: center;
}

.about__media {
  position: relative;
}

.about__badge {
  position: absolute;
  left: 1rem;
  bottom: 1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.9rem;
  border-radius: var(--radius-full);
  background: var(--white);
  border: 1px solid var(--line);
  box-shadow: var(--shadow-md);
  font-family: var(--font-heading);
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--green-800);
}

.about__title {
  margin: 0 0 1rem;
  font-size: clamp(1.7rem, 3.4vw, 2.5rem);
}

.about__text {
  margin: 0 0 1rem;
  color: var(--ink-soft);
  line-height: 1.8;
}

.about__button {
  margin-top: 0.75rem;
}

.highlights {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.highlight {
  padding: 1.5rem;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line);
  background: var(--white);
  transition:
    transform 0.25s var(--ease),
    box-shadow 0.25s var(--ease);
}

.highlight:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
}

.highlight__icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  margin-bottom: 1rem;
  border-radius: 14px;
  background: var(--green-100);
  color: var(--green-700);
}

.highlight:nth-child(3n + 2) .highlight__icon {
  background: var(--pink-100);
  color: #b06168;
}

.highlight:nth-child(3n + 3) .highlight__icon {
  background: var(--gold-100);
  color: var(--gold-600);
}

.highlight__title {
  margin: 0 0 0.4rem;
  font-size: 1.02rem;
}

.highlight__text {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--muted);
}

.card-grid {
  display: grid;
  gap: 1.1rem;
}

.card-grid--3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.gallery-preview {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.85rem;
}

.gallery-preview__item {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--cream-200);
}

.gallery-preview__item :deep(.smart-image) {
  border-radius: var(--radius-md);
  transition: transform 0.35s var(--ease);
}

.gallery-preview__item:hover :deep(.smart-image) {
  transform: scale(1.03);
}

.gallery-preview__zoom {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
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

.gallery-preview__item:hover .gallery-preview__zoom,
.gallery-preview__item:focus-visible .gallery-preview__zoom {
  opacity: 1;
}

.gallery-preview__caption {
  position: absolute;
  inset: auto 0 0;
  padding: 1.6rem 0.75rem 0.65rem;
  background: linear-gradient(180deg, transparent, rgba(16, 44, 21, 0.72));
  color: var(--white);
  font-size: 0.75rem;
  font-weight: 500;
  text-align: left;
  opacity: 0;
  transition: opacity 0.2s var(--ease);
}

.gallery-preview__item:hover .gallery-preview__caption,
.gallery-preview__item:focus-visible .gallery-preview__caption {
  opacity: 1;
}

.cta {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.75rem;
  padding: clamp(2rem, 5vw, 3.25rem);
  border-radius: var(--radius-xl);
  background: linear-gradient(120deg, var(--green-800), var(--green-950));
  color: var(--cream);
  box-shadow: var(--shadow-lg);
}

.cta__glow {
  position: absolute;
  inset: auto -10% -60% 45%;
  width: 520px;
  height: 380px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(229, 184, 63, 0.22), transparent 65%);
  pointer-events: none;
}

.cta__copy {
  position: relative;
  max-width: 560px;
}

.cta__eyebrow {
  margin: 0 0 0.5rem;
  font-family: var(--font-heading);
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.cta__title {
  margin: 0 0 0.6rem;
  color: var(--white);
  font-size: clamp(1.5rem, 3.2vw, 2.1rem);
}

.cta__text {
  margin: 0;
  font-size: 0.925rem;
  line-height: 1.75;
  color: rgba(248, 245, 233, 0.75);
}

.cta__actions {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.cta__stamp {
  position: absolute;
  right: 2rem;
  bottom: -1.5rem;
  color: rgba(248, 245, 233, 0.08);
  transform: rotate(-14deg);
}

@media (max-width: 980px) {
  .hero__grid {
    grid-template-columns: 1fr;
  }

  .hero__copy {
    max-width: 640px;
  }

  .hero__visual {
    order: -1;
  }

  .hero__frame {
    width: min(100%, 340px);
  }

  .hero__logo-wrap {
    width: clamp(160px, 40vw, 210px);
  }

  .about__grid {
    grid-template-columns: 1fr;
  }

  .about__media {
    max-width: 460px;
  }

  .card-grid--3,
  .highlights,
  .gallery-preview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .hero {
    padding-top: 2rem;
  }

  .hero__frame {
    width: min(100%, 300px);
  }

  .hero__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero__actions :deep(.btn) {
    width: 100%;
  }

  .hero__stats {
    gap: 1.25rem;
  }

  .card-grid--3,
  .highlights {
    grid-template-columns: 1fr;
  }

  .gallery-preview {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.55rem;
  }

  .cta__actions {
    width: 100%;
  }

  .cta__actions :deep(.btn) {
    flex: 1;
  }
}

@media (hover: none) {
  .gallery-preview__caption,
  .gallery-preview__zoom {
    opacity: 1;
  }
}
</style>
