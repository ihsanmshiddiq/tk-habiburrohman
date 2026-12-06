<script setup>
import AppIcon from './AppIcon.vue'

defineProps({
  title: { type: String, default: 'Belum ada data' },
  description: { type: String, default: '' },
  icon: { type: String, default: 'leaf' },
  compact: { type: Boolean, default: false },
})
</script>

<template>
  <div class="empty" :class="{ 'empty--compact': compact }">
    <span class="empty__icon" aria-hidden="true">
      <AppIcon :name="icon" :size="compact ? 20 : 26" />
    </span>
    <h3 class="empty__title">{{ title }}</h3>
    <p v-if="description" class="empty__description">{{ description }}</p>
    <slot />
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 3rem 1.5rem;
  border: 1px dashed var(--cream-300);
  border-radius: var(--radius-lg);
  background: rgba(255, 255, 255, 0.55);
}

.empty--compact {
  padding: 1.75rem 1rem;
}

.empty__icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 0.9rem;
  border-radius: 50%;
  color: var(--green-700);
  background: var(--green-100);
  border: 1px solid var(--green-200);
}

.empty--compact .empty__icon {
  width: 40px;
  height: 40px;
  margin-bottom: 0.6rem;
}

.empty__title {
  margin: 0 0 0.3rem;
  font-size: 1rem;
}

.empty__description {
  margin: 0;
  max-width: 44ch;
  font-size: 0.875rem;
  color: var(--muted);
}
</style>
