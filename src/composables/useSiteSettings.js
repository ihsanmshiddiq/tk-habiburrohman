import { ref } from 'vue'
import { defaultSiteSettings } from '@/config/settings'
import { isFirebaseConfigured } from '@/firebase'
import { fetchSiteSettings } from '@/services/site'

const settings = ref({ ...defaultSiteSettings })
const loading = ref(true)
const error = ref('')

let loaded = false
let loadingPromise = null

export async function loadSiteSettings(force = false) {
  if (loaded && !force) return settings.value
  if (loadingPromise && !force) return loadingPromise
  loading.value = true
  error.value = ''

  if (!isFirebaseConfigured) {
    loading.value = false
    loaded = true
    return settings.value
  }

  loadingPromise = fetchSiteSettings()
    .then((data) => {
      settings.value = { ...defaultSiteSettings, ...(data || {}) }
      return settings.value
    })
    .catch((err) => {
      error.value = err.message || 'Gagal memuat pengaturan website.'
      return settings.value
    })
    .finally(() => {
      loading.value = false
      loaded = true
      loadingPromise = null
    })

  return loadingPromise
}

export function useSiteSettings() {
  return {
    settings,
    loading,
    error,
    reload: () => loadSiteSettings(true),
  }
}
