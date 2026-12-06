<script setup>
import { watchEffect } from 'vue'
import ToastHost from '@/components/common/ToastHost.vue'
import { useSiteSettings, loadSiteSettings } from '@/composables/useSiteSettings'

const { settings } = useSiteSettings()

// Favicon dipasang di level aplikasi agar berlaku di halaman publik dan admin.
watchEffect(() => {
  const favicon = settings.value.faviconUrl || '/logo-tk-habiburrohman.png'
  let link = document.head.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  // Tipe file tidak dipatok supaya PNG, JPEG, maupun WebP tetap tampil.
  link.removeAttribute('type')
  link.href = favicon
})

loadSiteSettings()
</script>

<template>
  <RouterView />
  <ToastHost />
</template>
