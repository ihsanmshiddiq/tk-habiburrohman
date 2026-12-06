<script setup>
import AppIcon from './AppIcon.vue'
import AppButton from './AppButton.vue'

defineProps({
  title: { type: String, default: 'Konten gagal dimuat' },
  message: { type: String, default: 'Periksa koneksi internet lalu coba lagi.' },
})

defineEmits(['retry'])
</script>

<template>
  <div class="error-state" role="alert">
    <span class="error-state__icon" aria-hidden="true"><AppIcon name="alert" :size="22" /></span>
    <div>
      <h3 class="error-state__title">{{ title }}</h3>
      <p class="error-state__message">{{ message }}</p>
      <AppButton variant="secondary" size="sm" @click="$emit('retry')">Coba lagi</AppButton>
    </div>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  gap: 0.9rem;
  padding: 1.4rem;
  border-radius: var(--radius-md);
  background: var(--danger-soft);
  border: 1px solid #f0d4d4;
}

.error-state__icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  border-radius: 50%;
  color: var(--danger);
  background: var(--white);
}

.error-state__title {
  margin: 0 0 0.2rem;
  font-size: 0.95rem;
  color: var(--danger);
}

.error-state__message {
  margin: 0 0 0.75rem;
  font-size: 0.85rem;
  color: var(--ink-soft);
  overflow-wrap: anywhere;
}
</style>
