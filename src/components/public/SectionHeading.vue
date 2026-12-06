<script setup>
defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  align: { type: String, default: 'left' },
  level: { type: String, default: 'h2' },
})
</script>

<template>
  <div class="section-heading" :class="`section-heading--${align}`">
    <div class="section-heading__text">
      <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
      <component :is="level" v-if="title" class="section-heading__title">{{ title }}</component>
      <p v-if="description" class="section-heading__description">{{ description }}</p>
    </div>
    <div v-if="$slots.action" class="section-heading__action">
      <slot name="action" />
    </div>
  </div>
</template>

<style scoped>
.section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1.5rem;
  margin-bottom: 2.25rem;
}

.section-heading__text {
  max-width: 640px;
}

.section-heading__title {
  margin: 0;
  font-size: clamp(1.6rem, 3.2vw, 2.35rem);
  font-weight: 700;
  color: var(--green-900);
}

.section-heading__description {
  margin: 0.7rem 0 0;
  color: var(--muted);
  font-size: 0.95rem;
  line-height: 1.7;
}

.section-heading--center {
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.section-heading--center .section-heading__text {
  max-width: 620px;
}

.section-heading__action {
  flex-shrink: 0;
  padding-bottom: 0.2rem;
}

@media (max-width: 640px) {
  .section-heading {
    flex-direction: column;
    align-items: flex-start;
    margin-bottom: 1.75rem;
  }

  .section-heading--center {
    align-items: center;
  }
}
</style>
