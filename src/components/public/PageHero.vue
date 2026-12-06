<script setup>
import AppIcon from '@/components/common/AppIcon.vue'

defineProps({
  eyebrow: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  backTo: { type: String, default: '' },
  backLabel: { type: String, default: 'Kembali' },
})
</script>

<template>
  <section class="page-hero">
    <div class="page-hero__decor" aria-hidden="true">
      <span class="page-hero__circle page-hero__circle--pink"></span>
      <span class="page-hero__circle page-hero__circle--gold"></span>
      <svg class="page-hero__leaf" viewBox="0 0 120 120" fill="none">
        <path
          d="M22 98c2-42 30-70 76-76-4 44-32 72-76 76Z"
          stroke="currentColor"
          stroke-width="1.5"
          opacity="0.5"
        />
        <path d="M22 98c14-30 36-48 64-58" stroke="currentColor" stroke-width="1.5" opacity="0.5" />
      </svg>
    </div>
    <div class="container page-hero__inner">
      <RouterLink v-if="backTo" :to="backTo" class="page-hero__back">
        <AppIcon name="arrow-left" :size="16" />
        {{ backLabel }}
      </RouterLink>
      <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
      <h1 class="page-hero__title">{{ title }}</h1>
      <p v-if="description" class="page-hero__description">{{ description }}</p>
      <div v-if="$slots.default" class="page-hero__actions">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 85% 15%, rgba(229, 184, 63, 0.14), transparent 45%),
    radial-gradient(circle at 8% 90%, rgba(239, 160, 167, 0.14), transparent 45%),
    var(--cream);
  border-bottom: 1px solid var(--cream-300);
  padding-block: clamp(2.5rem, 6vw, 4.5rem);
  margin-bottom: clamp(2.5rem, 5vw, 4rem);
}

.page-hero__inner {
  position: relative;
  max-width: 820px;
}

.page-hero__decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.page-hero__circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
}

.page-hero__circle--pink {
  width: 160px;
  height: 160px;
  right: 6%;
  top: -50px;
  background: rgba(239, 160, 167, 0.22);
}

.page-hero__circle--gold {
  width: 90px;
  height: 90px;
  right: 18%;
  bottom: -30px;
  background: rgba(229, 184, 63, 0.2);
}

.page-hero__leaf {
  position: absolute;
  right: 30%;
  top: 20%;
  width: 90px;
  height: 90px;
  color: var(--green-600);
  opacity: 0.35;
  transform: rotate(12deg);
}

.page-hero__back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 1.1rem;
  font-family: var(--font-heading);
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--green-700);
}

.page-hero__title {
  margin: 0 0 0.75rem;
  font-size: clamp(2rem, 5vw, 2.9rem);
  line-height: 1.1;
}

.page-hero__description {
  margin: 0;
  max-width: 60ch;
  color: var(--ink-soft);
  font-size: 1rem;
  line-height: 1.75;
  white-space: pre-line;
}

.page-hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 1.4rem;
}
</style>
