<script setup>
import { ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  src: { type: String, default: '' },
  alt: { type: String, default: '' },
  ratio: { type: String, default: '4 / 3' },
  rounded: { type: String, default: 'var(--radius-md)' },
  hideLabel: { type: Boolean, default: false },
  eager: { type: Boolean, default: false },
})

const broken = ref(false)

watch(
  () => props.src,
  () => {
    broken.value = false
  },
)

function onError() {
  broken.value = true
}
</script>

<template>
  <div class="smart-image" :style="{ aspectRatio: ratio, borderRadius: rounded }">
    <img
      v-if="src && !broken"
      :src="src"
      :alt="alt || ''"
      :loading="eager ? 'eager' : 'lazy'"
      decoding="async"
      @error="onError"
    />
    <div v-else class="smart-image__fallback" role="img" :aria-label="alt ? `${alt} (belum tersedia)` : 'Foto belum tersedia'">
      <span class="smart-image__pattern" aria-hidden="true"></span>
      <AppIcon name="image" :size="26" />
      <span v-if="!hideLabel" class="smart-image__label">Foto belum tersedia</span>
    </div>
  </div>
</template>

<style scoped>
.smart-image {
  position: relative;
  width: 100%;
  overflow: hidden;
  background: var(--cream-200);
}

img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.smart-image__fallback {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  color: var(--green-600);
  background:
    radial-gradient(circle at 20% 15%, rgba(239, 160, 167, 0.28), transparent 45%),
    radial-gradient(circle at 85% 80%, rgba(229, 184, 63, 0.24), transparent 48%),
    linear-gradient(145deg, var(--cream) 0%, var(--green-100) 100%);
}

.smart-image__pattern {
  position: absolute;
  inset: 10px;
  border: 1px dashed rgba(39, 101, 44, 0.25);
  border-radius: calc(var(--radius-md) - 4px);
  pointer-events: none;
}

.smart-image__label {
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.02em;
  color: var(--green-700);
  opacity: 0.85;
}
</style>
