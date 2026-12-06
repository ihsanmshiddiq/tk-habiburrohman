<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: 'draft' },
})

const map = {
  published: { label: 'Terbit', className: 'is-published' },
  draft: { label: 'Draft', className: 'is-draft' },
  changed: { label: 'Perubahan draft', className: 'is-changed' },
  unpublished: { label: 'Belum terbit', className: 'is-unpublished' },
}

const meta = computed(() => map[props.status] || map.draft)
</script>

<template>
  <span class="status" :class="meta.className">
    <span class="status__dot" aria-hidden="true"></span>
    {{ meta.label }}
  </span>
</template>

<style scoped>
.status {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  font-weight: 600;
  font-family: var(--font-heading);
  padding: 0.2rem 0.6rem;
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  white-space: nowrap;
}

.status__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}

.is-published {
  color: #236229;
  background: var(--success-soft);
  border-color: #c9e4c7;
}

.is-draft {
  color: #8a6a12;
  background: var(--gold-100);
  border-color: var(--gold-300);
}

.is-changed {
  color: #97611f;
  background: #fdf2e4;
  border-color: #f1d6b4;
}

.is-unpublished {
  color: var(--muted);
  background: var(--cream-200);
  border-color: var(--line);
}
</style>
