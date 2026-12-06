import { readonly, ref } from 'vue'
import { isFirebaseConfigured } from '@/firebase'
import { authErrorMessage, signIn, signOutAdmin, watchAuthState } from '@/services/auth'

const user = ref(null)
const isAdmin = ref(false)
const ready = ref(false)
const loading = ref(false)
const error = ref('')

let initialized = false
let resolveReady
const readyPromise = new Promise((resolve) => {
  resolveReady = resolve
})

export function initAuth() {
  if (initialized) return
  initialized = true
  if (!isFirebaseConfigured) {
    ready.value = true
    resolveReady()
    return
  }
  watchAuthState((nextUser, admin) => {
    user.value = nextUser
    isAdmin.value = admin
    if (!nextUser) error.value = ''
    ready.value = true
    resolveReady()
  })
}

export async function waitForAuth() {
  if (!ready.value) await readyPromise
}

export function useAuth() {
  async function login(email, password) {
    error.value = ''
    loading.value = true
    try {
      const signedUser = await signIn(email, password)
      user.value = signedUser
      isAdmin.value = true
    } catch (err) {
      error.value = authErrorMessage(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await signOutAdmin()
    user.value = null
    isAdmin.value = false
  }

  return {
    user: readonly(user),
    isAdmin: readonly(isAdmin),
    ready: readonly(ready),
    loading: readonly(loading),
    error,
    login,
    logout,
  }
}
