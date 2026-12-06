<script setup>
import { onMounted } from 'vue'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { setSeo } from '@/utils/seo'

onMounted(() => {
  setSeo({ title: 'Halaman tidak ditemukan' })
})
</script>

<template>
  <section class="not-found">
    <div class="not-found__decor" aria-hidden="true">
      <span class="not-found__blob"></span>
      <svg viewBox="0 0 200 200" class="not-found__leaf">
        <path d="M30 170C34 96 84 46 162 36c-8 78-58 128-132 134Z" stroke="currentColor" stroke-width="1.4" fill="none" />
        <path d="M30 170c26-56 62-92 116-114" stroke="currentColor" stroke-width="1.4" fill="none" />
      </svg>
    </div>
    <div class="container not-found__inner">
      <p class="not-found__code">404</p>
      <p class="eyebrow">Halaman tidak ditemukan</p>
      <h1>Sepertinya halaman ini tidak tersedia</h1>
      <p class="not-found__text">
        Alamat yang Anda buka mungkin salah atau halaman sudah dipindahkan. Silakan kembali ke
        beranda atau lihat halaman lainnya.
      </p>
      <div class="not-found__actions">
        <AppButton to="/">
          <AppIcon name="arrow-left" :size="17" />
          Kembali ke beranda
        </AppButton>
        <AppButton to="/kontak" variant="secondary">Hubungi sekolah</AppButton>
      </div>
    </div>
  </section>
</template>

<style scoped>
.not-found {
  position: relative;
  overflow: hidden;
  padding-block: clamp(3.5rem, 9vw, 7rem);
  background:
    radial-gradient(circle at 78% 18%, rgba(239, 160, 167, 0.18), transparent 45%),
    radial-gradient(circle at 10% 80%, rgba(229, 184, 63, 0.16), transparent 45%),
    var(--cream);
}

.not-found__decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.not-found__blob {
  position: absolute;
  right: 6%;
  top: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: rgba(229, 184, 63, 0.16);
}

.not-found__leaf {
  position: absolute;
  right: 12%;
  bottom: 0;
  width: 170px;
  height: 170px;
  color: var(--green-600);
  opacity: 0.35;
}

.not-found__inner {
  position: relative;
  max-width: 640px;
}

.not-found__code {
  margin: 0 0 0.25rem;
  font-family: var(--font-heading);
  font-size: clamp(4rem, 12vw, 7rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
  color: var(--green-200);
}

.not-found h1 {
  margin: 0 0 0.75rem;
  font-size: clamp(1.75rem, 4vw, 2.4rem);
}

.not-found__text {
  margin: 0 0 1.5rem;
  color: var(--ink-soft);
  line-height: 1.75;
}

.not-found__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}
</style>
