<script setup>
import { computed } from 'vue'
import SmartImage from '@/components/common/SmartImage.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { formatDate, truncate } from '@/utils/format'

const props = defineProps({
  item: { type: Object, required: true },
  kind: { type: String, default: 'program' },
  to: { type: [String, Object], default: null },
  ratio: { type: String, default: '4 / 3' },
})

const title = computed(() => props.item.title || props.item.name || props.item.question || 'Tanpa judul')
const description = computed(() => props.item.description || props.item.body || props.item.answer || '')
const image = computed(() => props.item.imageUrl || props.item.thumbnailUrl || '')
const imageAlt = computed(() => props.item.imageAlt || props.item.thumbnailAlt || title.value)
const date = computed(() => props.item.date)

const tag = computed(() => (props.to ? 'RouterLink' : 'article'))
</script>

<template>
  <component :is="tag" :to="to || undefined" class="content-card" :class="{ 'content-card--link': to }">
    <SmartImage
      :src="image"
      :alt="imageAlt"
      :ratio="ratio"
      rounded="var(--radius-md)"
      hide-label
    />
    <div class="content-card__body">
      <p v-if="date" class="content-card__meta">
        <AppIcon name="calendar" :size="14" />
        {{ formatDate(date) }}
      </p>
      <p v-else-if="item.category" class="content-card__meta">
        <AppIcon name="grid" :size="13" />
        {{ item.category }}
      </p>
      <h3 class="content-card__title">{{ title }}</h3>
      <p v-if="description" class="content-card__description">
        {{ kind === 'announcement' ? truncate(description, 150) : truncate(description, 118) }}
      </p>
      <span v-if="to" class="content-card__more">
        Selengkapnya
        <AppIcon name="arrow-right" :size="15" />
      </span>
    </div>
  </component>
</template>

<style scoped>
.content-card {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  height: 100%;
  padding: 0.6rem 0.6rem 1.15rem;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--white);
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.25s var(--ease),
    box-shadow 0.25s var(--ease),
    border-color 0.25s var(--ease);
}

.content-card--link:hover {
  transform: translateY(-4px);
  border-color: var(--green-200);
  box-shadow: var(--shadow-md);
}

.content-card__body {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding-inline: 0.6rem;
  flex: 1;
}

.content-card__meta {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  font-family: var(--font-heading);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--green-600);
}

.content-card__title {
  margin: 0;
  font-size: 1.08rem;
  line-height: 1.35;
  color: var(--green-900);
}

.content-card__description {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.65;
  color: var(--muted);
}

.content-card__more {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.6rem;
  font-family: var(--font-heading);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--green-700);
}

.content-card--link:hover .content-card__more {
  gap: 0.55rem;
}
</style>
