<script setup>
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import AppIcon from '@/components/common/AppIcon.vue'

const props = defineProps({
  items: { type: Array, default: () => [] },
  open: { type: Boolean, default: false },
  index: { type: Number, default: 0 },
})

const emit = defineEmits(['close', 'update:index'])
const closeButton = ref(null)

const current = computed(() => props.items[props.index] || null)
const hasMultiple = computed(() => props.items.length > 1)

function next() {
  if (!props.items.length) return
  emit('update:index', (props.index + 1) % props.items.length)
}

function previous() {
  if (!props.items.length) return
  emit('update:index', (props.index - 1 + props.items.length) % props.items.length)
}

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
  if (event.key === 'ArrowRight') next()
  if (event.key === 'ArrowLeft') previous()
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.addEventListener('keydown', onKeydown)
      await nextTick()
      closeButton.value?.focus?.()
    } else {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKeydown)
    }
  },
)

onBeforeUnmount(() => {
  document.body.style.overflow = ''
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="lightbox">
      <div v-if="open && current" class="lightbox" role="dialog" aria-modal="true" aria-label="Pratinjau foto galeri">
        <div class="lightbox__backdrop" @click="$emit('close')"></div>
        <div class="lightbox__panel">
          <button
            ref="closeButton"
            type="button"
            class="lightbox__close"
            aria-label="Tutup pratinjau"
            @click="$emit('close')"
          >
            <AppIcon name="close" :size="20" />
          </button>

          <div class="lightbox__image-wrap">
            <img
              v-if="current.imageUrl"
              :src="current.imageUrl"
              :alt="current.imageAlt || current.title || 'Foto galeri'"
              class="lightbox__image"
            />
            <div v-else class="lightbox__fallback">Foto belum tersedia</div>

            <button
              v-if="hasMultiple"
              type="button"
              class="lightbox__nav lightbox__nav--prev"
              aria-label="Foto sebelumnya"
              @click="previous"
            >
              <AppIcon name="chevron-left" :size="22" />
            </button>
            <button
              v-if="hasMultiple"
              type="button"
              class="lightbox__nav lightbox__nav--next"
              aria-label="Foto berikutnya"
              @click="next"
            >
              <AppIcon name="chevron-right" :size="22" />
            </button>
          </div>

          <div class="lightbox__caption">
            <p class="lightbox__title">{{ current.title }}</p>
            <p class="lightbox__meta">
              <span v-if="current.category">{{ current.category }}</span>
              <span v-if="hasMultiple">{{ index + 1 }} / {{ items.length }}</span>
            </p>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.lightbox {
  position: fixed;
  inset: 0;
  z-index: 130;
  display: grid;
  place-items: center;
  padding: 1rem;
}

.lightbox__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(12, 32, 16, 0.82);
  backdrop-filter: blur(4px);
}

.lightbox__panel {
  position: relative;
  width: min(100%, 960px);
  max-height: 92vh;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.lightbox__image-wrap {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 200px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  background: rgba(255, 255, 255, 0.04);
}

.lightbox__image {
  max-width: 100%;
  max-height: 72vh;
  width: auto;
  height: auto;
  object-fit: contain;
}

.lightbox__fallback {
  display: grid;
  place-items: center;
  width: min(100%, 640px);
  aspect-ratio: 4 / 3;
  color: var(--cream);
  font-size: 0.9rem;
  background: rgba(255, 255, 255, 0.08);
}

.lightbox__close {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.92);
  color: var(--green-900);
}

.lightbox__nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.9);
  color: var(--green-900);
}

.lightbox__nav--prev {
  left: 0.75rem;
}

.lightbox__nav--next {
  right: 0.75rem;
}

.lightbox__caption {
  color: var(--cream);
  padding-inline: 0.25rem;
}

.lightbox__title {
  margin: 0;
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 0.95rem;
}

.lightbox__meta {
  display: flex;
  gap: 0.75rem;
  margin: 0.15rem 0 0;
  font-size: 0.78rem;
  color: rgba(248, 245, 233, 0.68);
}

.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.2s var(--ease);
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}
</style>
