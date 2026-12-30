<script setup>
import { computed } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'
import SmartImage from '@/components/common/SmartImage.vue'
import { formatDate, paragraphs, splitLines } from '@/utils/format'

const props = defineProps({
  type: { type: String, default: 'program' },
  data: { type: Object, default: () => ({}) },
  device: { type: String, default: 'desktop' },
})

const title = computed(
  () => props.data.title || props.data.name || props.data.question || 'Judul konten',
)
const description = computed(
  () => props.data.description || props.data.body || props.data.answer || props.data.intro || '',
)
const image = computed(() => props.data.imageUrl || props.data.thumbnailUrl || '')
const paragraphsList = computed(() => paragraphs(description.value))
const mission = computed(() => splitLines(props.data.mission || ''))
const values = computed(() => splitLines(props.data.values || ''))
const requirements = computed(() => splitLines(props.data.requirements || ''))
const learning = computed(() => splitLines(props.data.learning || ''))
const steps = computed(() => splitLines(props.data.steps || ''))

const isEmpty = computed(() => {
  return !title.value || title.value === 'Judul konten'
})
</script>

<template>
  <div class="preview" :class="`preview--${device}`">
    <div class="preview__browser">
      <span class="preview__dot"></span>
      <span class="preview__dot"></span>
      <span class="preview__dot"></span>
      <span class="preview__url">tk-habiburrohman · pratinjau</span>
    </div>

    <div class="preview__page">
      <p v-if="isEmpty && !description" class="preview__empty">
        <AppIcon name="eye" :size="16" />
        Isi formulir untuk melihat pratinjau konten.
      </p>

      <template v-else-if="type === 'about'">
        <p class="preview__eyebrow">Profil Sekolah</p>
        <h1 class="preview__title">{{ title }}</h1>
        <SmartImage :src="image" ratio="16 / 9" />
        <div class="preview__prose">
          <p v-for="(paragraph, index) in paragraphsList" :key="index">{{ paragraph }}</p>
        </div>
        <div v-if="data.vision || mission.length" class="preview__cards">
          <div v-if="data.vision" class="preview__mini-card">
            <h3>Visi</h3>
            <p>{{ data.vision }}</p>
          </div>
          <div v-if="mission.length" class="preview__mini-card">
            <h3>Misi</h3>
            <ul>
              <li v-for="item in mission" :key="item">{{ item }}</li>
            </ul>
          </div>
        </div>
        <div v-if="learning.length" class="preview__mini-card">
          <h3>Materi pembelajaran</h3>
          <ul>
            <li v-for="item in learning" :key="item">{{ item }}</li>
          </ul>
        </div>
        <ul v-if="values.length" class="preview__chips">
          <li v-for="value in values" :key="value">{{ value }}</li>
        </ul>
      </template>

      <template v-else-if="type === 'admission'">
        <p class="preview__eyebrow">Pendaftaran</p>
        <h1 class="preview__title">{{ title }}</h1>
        <SmartImage v-if="data.bannerUrl" :src="data.bannerUrl" ratio="1 / 1" />
        <div class="preview__prose">
          <p v-for="(paragraph, index) in paragraphsList" :key="index">{{ paragraph }}</p>
        </div>
        <div v-if="learning.length" class="preview__mini-card">
          <h3>Materi pembelajaran</h3>
          <ul>
            <li v-for="item in learning" :key="item">{{ item }}</li>
          </ul>
        </div>
        <div v-if="requirements.length" class="preview__mini-card">
          <h3>Persyaratan</h3>
          <ul>
            <li v-for="item in requirements" :key="item">{{ item }}</li>
          </ul>
        </div>
        <div v-if="steps.length" class="preview__mini-card">
          <h3>Alur pendaftaran</h3>
          <ol>
            <li v-for="item in steps" :key="item">{{ item }}</li>
          </ol>
        </div>
      </template>

      <template v-else-if="type === 'announcement'">
        <p class="preview__eyebrow">Pengumuman</p>
        <div class="preview__announcement">
          <h2>{{ title }}</h2>
          <p v-if="data.date" class="preview__meta">{{ formatDate(data.date) }}</p>
          <p class="preview__text-block">{{ description }}</p>
        </div>
      </template>

      <template v-else-if="type === 'faq'">
        <p class="preview__eyebrow">FAQ</p>
        <div class="preview__faq">
          <div class="preview__faq-question">
            {{ title }}
            <AppIcon name="chevron-down" :size="16" />
          </div>
          <p class="preview__faq-answer">{{ description }}</p>
        </div>
      </template>

      <template v-else-if="type === 'gallery'">
        <p class="preview__eyebrow">Galeri</p>
        <SmartImage :src="image" ratio="4 / 3" />
        <h2 class="preview__card-title">{{ title }}</h2>
        <p v-if="data.category" class="preview__meta">{{ data.category }}</p>
      </template>

      <template v-else-if="type === 'facility' || type === 'highlight'">
        <p class="preview__eyebrow">{{ type === 'facility' ? 'Fasilitas' : 'Keunggulan' }}</p>
        <SmartImage v-if="type === 'facility'" :src="image" ratio="4 / 3" />
        <span v-else class="preview__icon"><AppIcon :name="data.icon || 'leaf'" :size="20" /></span>
        <h2 class="preview__card-title">{{ title }}</h2>
        <p class="preview__text-block">{{ description }}</p>
      </template>

      <template v-else>
        <p class="preview__eyebrow">Program</p>
        <h1 class="preview__title">{{ title }}</h1>
        <p v-if="type === 'activity' && data.date" class="preview__meta">
          {{ formatDate(data.date) }}
        </p>
        <SmartImage :src="image" ratio="16 / 9" />
        <div class="preview__prose">
          <p v-for="(paragraph, index) in paragraphsList" :key="index">{{ paragraph }}</p>
          <p v-if="!paragraphsList.length" class="preview__muted">Deskripsi belum diisi.</p>
        </div>
        <div v-if="data.images?.length" class="preview__thumbs">
          <SmartImage
            v-for="(url, index) in data.images"
            :key="url + index"
            :src="url"
            ratio="1 / 1"
            hide-label
          />
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.preview {
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line);
  background: var(--white);
  box-shadow: var(--shadow-sm);
  transition: max-width 0.25s var(--ease);
}

.preview--mobile {
  max-width: 380px;
  margin-inline: auto;
}

.preview__browser {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid var(--cream-200);
  background: var(--cream);
}

.preview__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--cream-300);
}

.preview__dot:first-child {
  background: var(--pink-300);
}

.preview__dot:nth-child(2) {
  background: var(--gold-300);
}

.preview__dot:nth-child(3) {
  background: var(--green-200);
}

.preview__url {
  margin-left: auto;
  font-size: 0.66rem;
  color: var(--muted);
}

.preview__page {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  max-height: 68vh;
  overflow-y: auto;
}

.preview--mobile .preview__page {
  max-height: 60vh;
  padding: 1.1rem;
}

.preview__empty {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  padding: 2rem 1rem;
  justify-content: center;
  color: var(--muted);
  font-size: 0.85rem;
  text-align: center;
}

.preview__eyebrow {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--green-600);
}

.preview__title {
  margin: 0;
  font-size: 1.55rem;
  line-height: 1.2;
}

.preview--mobile .preview__title {
  font-size: 1.3rem;
}

.preview__card-title {
  margin: 0;
  font-size: 1.15rem;
}

.preview__meta {
  margin: 0;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--green-600);
}

.preview__prose p,
.preview__text-block {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--ink-soft);
  white-space: pre-line;
}

.preview__muted {
  color: var(--muted);
  font-style: italic;
}

.preview__cards {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.6rem;
}

.preview__mini-card {
  padding: 0.9rem;
  border-radius: var(--radius-md);
  background: var(--green-50);
  border: 1px solid var(--green-200);
}

.preview--mobile .preview__mini-card {
  padding: 0.75rem;
}

.preview__mini-card h3 {
  margin: 0 0 0.3rem;
  font-size: 0.9rem;
}

.preview__mini-card p,
.preview__mini-card ul,
.preview__mini-card ol {
  margin: 0;
  padding-left: 1rem;
  font-size: 0.8rem;
  line-height: 1.6;
  color: var(--ink-soft);
  white-space: pre-line;
}

.preview__mini-card p {
  padding-left: 0;
}

.preview__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.preview__chips li {
  padding: 0.25rem 0.6rem;
  border-radius: var(--radius-full);
  background: var(--gold-100);
  border: 1px solid var(--gold-300);
  font-size: 0.72rem;
  color: #7a5c0f;
}

.preview__announcement {
  padding: 1rem;
  border-radius: var(--radius-md);
  background: var(--gold-100);
  border: 1px solid var(--gold-300);
}

.preview__announcement h2 {
  margin: 0 0 0.15rem;
  font-size: 1rem;
}

.preview__announcement .preview__text-block {
  margin-top: 0.35rem;
}

.preview__faq {
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.preview__faq-question {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.85rem 0.95rem;
  font-family: var(--font-heading);
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--green-900);
  background: var(--green-50);
}

.preview__faq-answer {
  margin: 0;
  padding: 0.85rem 0.95rem;
  font-size: 0.82rem;
  line-height: 1.6;
  color: var(--ink-soft);
  white-space: pre-line;
}

.preview__icon {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--green-100);
  color: var(--green-700);
}

.preview__thumbs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.35rem;
}

.preview__thumbs :deep(.smart-image) {
  border-radius: var(--radius-sm);
}
</style>
