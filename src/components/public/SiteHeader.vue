<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import { useSiteSettings } from '@/composables/useSiteSettings'

const { settings } = useSiteSettings()
const route = useRoute()

const menuOpen = ref(false)
const scrolled = ref(false)

const navItems = [
  { label: 'Beranda', to: '/' },
  { label: 'Tentang', to: '/tentang-kami' },
  { label: 'Program', to: '/program' },
  { label: 'Kegiatan', to: '/kegiatan' },
  { label: 'Fasilitas', to: '/fasilitas' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Kontak', to: '/kontak' },
]

const logoUrl = computed(() => settings.value.logoUrl || '/logo-tk-habiburrohman.png')

function isActive(item) {
  if (item.to === '/') return route.path === '/'
  return route.path === item.to || route.path.startsWith(`${item.to}/`)
}

function onScroll() {
  scrolled.value = window.scrollY > 10
}

function onKeydown(event) {
  if (event.key === 'Escape') menuOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

watch(menuOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled || menuOpen }">
    <div class="container site-header__inner">
      <RouterLink to="/" class="brand" aria-label="TK Habiburrohman — beranda">
        <img class="brand__logo" :src="logoUrl" alt="Logo TK Habiburrohman" width="48" height="48" />
        <span class="brand__text">
          <span class="brand__name">{{ settings.schoolName || 'TK Habiburrohman' }}</span>
          <span class="brand__tagline">{{ settings.tagline || 'Islamic School Kindergarten' }}</span>
        </span>
      </RouterLink>

      <nav class="nav" aria-label="Navigasi utama">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav__link"
          :class="{ 'is-active': isActive(item) }"
        >
          {{ item.label }}
        </RouterLink>
      </nav>

      <div class="site-header__actions">
        <AppButton to="/pendaftaran" size="sm" class="site-header__cta">Daftar</AppButton>
        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="menuOpen"
          aria-controls="menu-mobile"
          :aria-label="menuOpen ? 'Tutup menu' : 'Buka menu'"
          @click="menuOpen = !menuOpen"
        >
          <AppIcon :name="menuOpen ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="menuOpen" id="menu-mobile" class="mobile-menu">
        <nav class="container mobile-menu__nav" aria-label="Navigasi mobile">
          <RouterLink
            v-for="item in navItems"
            :key="item.to"
            :to="item.to"
            class="mobile-menu__link"
            :class="{ 'is-active': isActive(item) }"
          >
            {{ item.label }}
            <AppIcon name="arrow-up-right" :size="17" />
          </RouterLink>
          <RouterLink to="/pendaftaran" class="mobile-menu__cta">
            <span>
              <strong>Pendaftaran siswa baru</strong>
              <small>Lihat informasi pendaftaran</small>
            </span>
            <AppIcon name="arrow-right" :size="18" />
          </RouterLink>
        </nav>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: rgba(248, 245, 233, 0.82);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid transparent;
  transition:
    background-color 0.25s var(--ease),
    border-color 0.25s var(--ease),
    box-shadow 0.25s var(--ease);
}

.site-header.is-scrolled {
  background: rgba(255, 255, 255, 0.94);
  border-color: var(--line);
  box-shadow: 0 8px 30px -24px rgba(37, 53, 43, 0.5);
}

.site-header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  height: var(--header-h);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  min-width: 0;
}

.brand__logo {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--white);
  border: 1px solid var(--line);
  padding: 2px;
}

.brand__text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}

.brand__name {
  font-family: var(--font-heading);
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: var(--green-900);
}

.brand__tagline {
  font-size: 0.62rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--muted);
  white-space: nowrap;
}

.nav {
  display: flex;
  align-items: center;
  gap: 0.1rem;
}

.nav__link {
  padding: 0.45rem 0.6rem;
  border-radius: var(--radius-full);
  font-size: 0.845rem;
  font-weight: 500;
  color: var(--ink-soft);
  transition:
    background-color 0.2s var(--ease),
    color 0.2s var(--ease);
}

.nav__link:hover {
  background: var(--green-50);
  color: var(--green-800);
}

.nav__link.is-active {
  color: var(--green-800);
  background: var(--green-100);
  font-weight: 600;
}

.site-header__actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.menu-toggle {
  display: none;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--green-800);
  width: 42px;
  height: 42px;
  border-radius: 50%;
  place-items: center;
}

.mobile-menu {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  height: calc(100vh - var(--header-h));
  height: calc(100dvh - var(--header-h));
  z-index: 55;
  background: var(--cream);
  overflow-y: auto;
  padding-bottom: 2rem;
}

.mobile-menu__nav {
  display: flex;
  flex-direction: column;
  padding-top: 1rem;
}

.mobile-menu__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.95rem 0.25rem;
  border-bottom: 1px solid var(--cream-300);
  font-family: var(--font-heading);
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--ink);
}

.mobile-menu__link.is-active {
  color: var(--green-700);
}

.mobile-menu__cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.5rem;
  padding: 1.1rem 1.25rem;
  border-radius: var(--radius-lg);
  background: var(--green-700);
  color: var(--white);
}

.mobile-menu__cta span {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.mobile-menu__cta strong {
  font-family: var(--font-heading);
  font-size: 0.95rem;
}

.mobile-menu__cta small {
  font-size: 0.78rem;
  opacity: 0.85;
}

.mobile-menu__cta:hover {
  color: var(--white);
  background: var(--green-800);
}

.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.2s var(--ease),
    transform 0.2s var(--ease);
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 1120px) {
  .nav {
    display: none;
  }

  .menu-toggle {
    display: grid;
  }
}

@media (max-width: 480px) {
  .brand__tagline {
    display: none;
  }

  .site-header__cta {
    display: none;
  }
}
</style>
