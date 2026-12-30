<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/common/AppIcon.vue'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import { contentModules, contentModuleOrder } from '@/config/modules'

const route = useRoute()
const router = useRouter()
const { user, isAdmin, logout } = useAuth()
const { notify } = useToast()

const sidebarOpen = ref(false)

const contentLinks = contentModuleOrder.map((key) => ({
  label: contentModules[key].labelPlural,
  to: `/admin/konten/${key}`,
}))

const pageLinks = [
  { label: 'Profil Sekolah', to: '/admin/halaman/about' },
  { label: 'Informasi Pendaftaran', to: '/admin/halaman/admission' },
]

const utilityLinks = [
  { label: 'Media Library', to: '/admin/media', icon: 'image' },
  { label: 'Pengaturan Website', to: '/admin/pengaturan', icon: 'settings' },
]

const pageTitle = computed(() => route.meta.title || 'Dashboard')
const userEmail = computed(() => user.value?.email || '')

function isActive(path) {
  return route.path === path || route.path.startsWith(`${path}/`)
}

async function onLogout() {
  await logout()
  notify('Anda telah keluar.', 'info')
  router.push({ name: 'admin-login' })
}

watch(
  () => route.fullPath,
  () => {
    sidebarOpen.value = false
  },
)

// Sesi berakhir / logout di tab lain: kembalikan ke halaman login.
watch(isAdmin, (value) => {
  if (!value) {
    router.replace({ name: 'admin-login', query: { redirect: route.fullPath } })
  }
})
</script>

<template>
  <div class="admin">
    <aside class="sidebar" :class="{ 'is-open': sidebarOpen }">
      <div class="sidebar__brand">
        <img src="/logo-tk-habiburrohman.png" alt="Logo TK TPA Habiburrohman" width="40" height="40" />
        <div>
          <p class="sidebar__name">TK TPA Habiburrohman</p>
          <p class="sidebar__label">Admin CMS</p>
        </div>
      </div>

      <nav class="sidebar__nav" aria-label="Navigasi admin">
        <RouterLink to="/admin" class="sidebar__link" :class="{ 'is-active': route.path === '/admin' }">
          <AppIcon name="home" :size="17" />
          Dashboard
        </RouterLink>

        <p class="sidebar__group">Konten</p>
        <RouterLink
          v-for="link in contentLinks"
          :key="link.to"
          :to="link.to"
          class="sidebar__link"
          :class="{ 'is-active': isActive(link.to) }"
        >
          <AppIcon name="file" :size="17" />
          {{ link.label }}
        </RouterLink>

        <p class="sidebar__group">Halaman</p>
        <RouterLink
          v-for="link in pageLinks"
          :key="link.to"
          :to="link.to"
          class="sidebar__link"
          :class="{ 'is-active': isActive(link.to) }"
        >
          <AppIcon name="globe" :size="17" />
          {{ link.label }}
        </RouterLink>

        <p class="sidebar__group">Media &amp; Pengaturan</p>
        <RouterLink
          v-for="link in utilityLinks"
          :key="link.to"
          :to="link.to"
          class="sidebar__link"
          :class="{ 'is-active': isActive(link.to) }"
        >
          <AppIcon :name="link.icon" :size="17" />
          {{ link.label }}
        </RouterLink>
      </nav>

      <div class="sidebar__footer">
        <RouterLink to="/" target="_blank" class="sidebar__site-link">
          <AppIcon name="external" :size="15" />
          Lihat website
        </RouterLink>
        <p class="sidebar__version">CMS v0.1 · Firebase</p>
      </div>
    </aside>

    <div v-if="sidebarOpen" class="sidebar-backdrop" @click="sidebarOpen = false"></div>

    <div class="admin__main">
      <header class="topbar">
        <button
          type="button"
          class="topbar__menu"
          aria-label="Buka menu admin"
          :aria-expanded="sidebarOpen"
          @click="sidebarOpen = !sidebarOpen"
        >
          <AppIcon name="menu" :size="20" />
        </button>
        <h1 class="topbar__title">{{ pageTitle }}</h1>
        <div class="topbar__user">
          <span class="topbar__avatar" aria-hidden="true">{{ userEmail.slice(0, 1).toUpperCase() }}</span>
          <span class="topbar__email">{{ userEmail }}</span>
          <button type="button" class="topbar__logout" title="Keluar" @click="onLogout">
            <AppIcon name="logout" :size="17" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main class="admin__content">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin {
  min-height: 100vh;
  background: #f6f4ec;
  font-family: var(--font-body);
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  z-index: 70;
  display: flex;
  flex-direction: column;
  width: 258px;
  background: var(--green-950);
  color: rgba(248, 245, 233, 0.8);
  padding: 1.1rem 0.9rem;
  overflow-y: auto;
}

.sidebar__brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.35rem 0.45rem 1.1rem;
  border-bottom: 1px solid rgba(248, 245, 233, 0.12);
  margin-bottom: 0.9rem;
}

.sidebar__brand img {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--white);
  padding: 2px;
  object-fit: cover;
}

.sidebar__name {
  margin: 0;
  font-family: var(--font-heading);
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--white);
}

.sidebar__label {
  margin: 0;
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  flex: 1;
}

.sidebar__group {
  margin: 1rem 0.5rem 0.3rem;
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: rgba(248, 245, 233, 0.42);
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.55rem 0.65rem;
  border-radius: 9px;
  font-size: 0.85rem;
  font-weight: 500;
  color: rgba(248, 245, 233, 0.75);
  transition:
    background-color 0.15s var(--ease),
    color 0.15s var(--ease);
}

.sidebar__link:hover {
  background: rgba(248, 245, 233, 0.08);
  color: var(--white);
}

.sidebar__link.is-active {
  background: var(--green-700);
  color: var(--white);
  font-weight: 600;
}

.sidebar__footer {
  margin-top: 1rem;
  padding-top: 0.9rem;
  border-top: 1px solid rgba(248, 245, 233, 0.12);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.sidebar__site-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  color: var(--gold-300);
}

.sidebar__version {
  margin: 0;
  font-size: 0.66rem;
  color: rgba(248, 245, 233, 0.35);
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 65;
  background: rgba(16, 44, 21, 0.4);
}

.admin__main {
  margin-left: 258px;
  min-width: 0;
}

.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  height: 64px;
  padding-inline: 1.5rem;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}

.topbar__menu {
  display: none;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--green-900);
}

.topbar__title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.topbar__user {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.topbar__avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--green-100);
  color: var(--green-800);
  font-family: var(--font-heading);
  font-weight: 700;
  font-size: 0.8rem;
}

.topbar__email {
  font-size: 0.78rem;
  color: var(--muted);
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.topbar__logout {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.4rem 0.7rem;
  border-radius: var(--radius-full);
  border: 1px solid var(--line);
  background: var(--white);
  color: var(--ink-soft);
  font-size: 0.78rem;
}

.topbar__logout:hover {
  border-color: var(--danger);
  color: var(--danger);
}

.admin__content {
  padding: 1.5rem clamp(1rem, 3vw, 2rem) 3rem;
  max-width: 1240px;
}

@media (max-width: 960px) {
  .sidebar {
    transform: translateX(-100%);
    transition: transform 0.25s var(--ease);
    width: 272px;
  }

  .sidebar.is-open {
    transform: translateX(0);
  }

  .admin__main {
    margin-left: 0;
  }

  .topbar__menu {
    display: grid;
  }

  .topbar {
    padding-inline: 1rem;
  }

  .topbar__email {
    display: none;
  }
}

@media (max-width: 480px) {
  .topbar__logout span {
    display: none;
  }
}
</style>
