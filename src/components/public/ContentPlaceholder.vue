<script setup>
import AppIcon from '@/components/common/AppIcon.vue'

defineProps({
  title: { type: String, default: 'Konten belum tersedia' },
  description: {
    type: String,
    default: 'Informasi akan tampil di sini setelah ditambahkan oleh admin sekolah.',
  },
  icon: { type: String, default: 'leaf' },
})
</script>

<template>
  <div class="content-placeholder">
    <span class="content-placeholder__icon" aria-hidden="true">
      <AppIcon :name="icon" :size="22" />
    </span>
    <div>
      <p class="content-placeholder__badge">Konten belum tersedia</p>
      <h3 class="content-placeholder__title">{{ title }}</h3>
      <p class="content-placeholder__description">{{ description }}</p>
    </div>
  </div>
</template>

<style scoped>
.content-placeholder {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  padding: 1.5rem;
  border: 1px dashed var(--green-200);
  border-radius: var(--radius-lg);
  background:
    linear-gradient(135deg, rgba(255, 255, 255, 0.7), rgba(241, 247, 239, 0.8));
}

.content-placeholder__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 50%;
  background: var(--white);
  border: 1px solid var(--green-200);
  color: var(--green-700);
}

.content-placeholder__badge {
  display: inline-block;
  margin: 0 0 0.4rem;
  padding: 0.12rem 0.5rem;
  border-radius: var(--radius-full);
  background: var(--gold-100);
  border: 1px solid var(--gold-300);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8a6a12;
}

.content-placeholder__title {
  margin: 0 0 0.3rem;
  font-size: 1.05rem;
  color: var(--green-900);
}

.content-placeholder__description {
  margin: 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--muted);
  max-width: 60ch;
}
</style>
