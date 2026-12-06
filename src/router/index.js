import { createRouter, createWebHistory } from 'vue-router'
import { useAuth, waitForAuth } from '@/composables/useAuth'
import { setSeo } from '@/utils/seo'

const routes = [
  {
    path: '/',
    component: () => import('@/layouts/PublicLayout.vue'),
    children: [
      {
        path: '',
        name: 'home',
        component: () => import('@/views/public/HomeView.vue'),
        meta: { title: '' },
      },
      {
        path: 'tentang-kami',
        name: 'about',
        component: () => import('@/views/public/AboutView.vue'),
        meta: { title: 'Tentang Kami' },
      },
      {
        path: 'program',
        name: 'programs',
        component: () => import('@/views/public/ProgramsView.vue'),
        meta: { title: 'Program' },
      },
      {
        path: 'program/:slug',
        name: 'program-detail',
        component: () => import('@/views/public/ProgramDetailView.vue'),
        meta: { title: 'Program' },
      },
      {
        path: 'kegiatan',
        name: 'activities',
        component: () => import('@/views/public/ActivitiesView.vue'),
        meta: { title: 'Kegiatan' },
      },
      {
        path: 'kegiatan/:slug',
        name: 'activity-detail',
        component: () => import('@/views/public/ActivityDetailView.vue'),
        meta: { title: 'Kegiatan' },
      },
      {
        path: 'fasilitas',
        name: 'facilities',
        component: () => import('@/views/public/FacilitiesView.vue'),
        meta: { title: 'Fasilitas' },
      },
      {
        path: 'galeri',
        name: 'gallery',
        component: () => import('@/views/public/GalleryView.vue'),
        meta: { title: 'Galeri' },
      },
      {
        path: 'pendaftaran',
        name: 'admission',
        component: () => import('@/views/public/AdmissionView.vue'),
        meta: { title: 'Pendaftaran' },
      },
      {
        path: 'faq',
        name: 'faq',
        component: () => import('@/views/public/FaqView.vue'),
        meta: { title: 'FAQ' },
      },
      {
        path: 'kontak',
        name: 'contact',
        component: () => import('@/views/public/ContactView.vue'),
        meta: { title: 'Kontak' },
      },
      {
        path: ':pathMatch(.*)*',
        name: 'not-found',
        component: () => import('@/views/public/NotFoundView.vue'),
        meta: { title: 'Halaman tidak ditemukan' },
      },
    ],
  },
  {
    path: '/admin/login',
    name: 'admin-login',
    component: () => import('@/views/admin/LoginView.vue'),
    meta: { title: 'Masuk Admin', noindex: true },
  },
  {
    path: '/admin',
    component: () => import('@/layouts/AdminLayout.vue'),
    meta: { requiresAdmin: true, noindex: true },
    children: [
      {
        path: '',
        name: 'admin-dashboard',
        component: () => import('@/views/admin/DashboardView.vue'),
        meta: { title: 'Dashboard', requiresAdmin: true, noindex: true },
      },
      {
        path: 'konten/:module',
        name: 'admin-content',
        component: () => import('@/views/admin/ContentModuleView.vue'),
        meta: { title: 'Konten', requiresAdmin: true, noindex: true },
      },
      {
        path: 'konten/:module/:id',
        name: 'admin-content-editor',
        component: () => import('@/views/admin/ContentEditorView.vue'),
        meta: { title: 'Editor konten', requiresAdmin: true, noindex: true },
      },
      {
        path: 'halaman/:page',
        name: 'admin-page-editor',
        component: () => import('@/views/admin/ContentEditorView.vue'),
        meta: { title: 'Halaman', requiresAdmin: true, noindex: true },
      },
      {
        path: 'media',
        name: 'admin-media',
        component: () => import('@/views/admin/MediaLibraryView.vue'),
        meta: { title: 'Media Library', requiresAdmin: true, noindex: true },
      },
      {
        path: 'pengaturan',
        name: 'admin-settings',
        component: () => import('@/views/admin/SiteSettingsView.vue'),
        meta: { title: 'Pengaturan Website', requiresAdmin: true, noindex: true },
      },
      {
        path: ':pathMatch(.*)*',
        redirect: { name: 'admin-dashboard' },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, top: 90, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  const needsAuth = to.matched.some((record) => record.meta.requiresAdmin)
  if (needsAuth) {
    await waitForAuth()
    const { isAdmin } = useAuth()
    if (!isAdmin.value) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
    return true
  }

  if (to.name === 'admin-login') {
    await waitForAuth()
    const { isAdmin } = useAuth()
    if (isAdmin.value) return { name: 'admin-dashboard' }
  }

  return true
})

router.afterEach((to) => {
  setSeo({
    title: to.meta.title || '',
    noindex: Boolean(to.meta.noindex),
  })
})

export default router
