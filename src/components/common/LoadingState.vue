<script setup>
defineProps({
  label: { type: String, default: 'Memuat…' },
  inline: { type: Boolean, default: false },
  rows: { type: Number, default: 3 },
})
</script>

<template>
  <div v-if="inline" class="loading loading--inline" role="status">
    <span class="loading__spinner" aria-hidden="true"></span>
    <span>{{ label }}</span>
  </div>
  <div v-else class="loading" role="status" aria-live="polite">
    <span class="loading__spinner" aria-hidden="true"></span>
    <p class="loading__label">{{ label }}</p>
    <div class="loading__skeleton" aria-hidden="true">
      <span v-for="row in rows" :key="row" class="loading__bar" :style="{ width: `${100 - row * 12}%` }"></span>
    </div>
  </div>
</template>

<style scoped>
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 2.5rem 1rem;
  color: var(--muted);
  font-size: 0.875rem;
}

.loading--inline {
  flex-direction: row;
  justify-content: center;
  padding: 0.75rem;
}

.loading__spinner {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  border: 2.5px solid var(--green-200);
  border-top-color: var(--green-700);
  animation: spin 0.8s linear infinite;
}

.loading--inline .loading__spinner {
  width: 16px;
  height: 16px;
  border-width: 2px;
}

.loading__label {
  margin: 0;
}

.loading__skeleton {
  width: min(100%, 420px);
  margin-top: 0.75rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.loading__bar {
  height: 8px;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--cream-200), var(--green-100), var(--cream-200));
  background-size: 200% 100%;
  animation: shimmer 1.6s ease-in-out infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}
</style>
