import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '@/firebase'

const authErrorMessages = {
  'auth/invalid-credential': 'Email atau password salah.',
  'auth/invalid-email': 'Format email tidak valid.',
  'auth/missing-password': 'Password wajib diisi.',
  'auth/user-not-found': 'Akun tidak ditemukan.',
  'auth/wrong-password': 'Email atau password salah.',
  'auth/user-disabled': 'Akun ini dinonaktifkan.',
  'auth/too-many-requests': 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat.',
  'auth/network-request-failed': 'Koneksi internet bermasalah. Periksa jaringan lalu coba lagi.',
  'auth/operation-not-allowed': 'Login email/password belum diaktifkan di Firebase Console.',
}

export function authErrorMessage(error) {
  if (!error) return 'Terjadi kesalahan.'
  return authErrorMessages[error.code] || error.message || 'Gagal masuk. Coba lagi.'
}

// Hasil cek akses admin per UID, supaya pemantau status login tidak membaca
// Firestore lagi setelah login berhasil (dulu pengecekan jadi dua kali).
const adminAccessChecks = new Map()

/**
 * Sebuah akun dianggap admin jika memenuhi salah satu syarat:
 * 1. Punya custom claim `admin: true` (cara lanjutan, lewat `npm run set-admin`).
 * 2. Punya dokumen di koleksi `admins` dengan ID dokumen = UID akun
 *    (cara mudah: dibuat manual di Firebase Console, tanpa terminal).
 */
async function fetchAdminAccess(user) {
  try {
    // Token dari cache; tidak perlu memaksa refresh ke server tiap kali cek.
    const token = await user.getIdTokenResult()
    if (token.claims?.admin === true) return true
  } catch {
    // Abaikan; lanjut cek koleksi `admins` di bawah.
  }

  if (!db) return false

  try {
    const snapshot = await getDoc(doc(db, 'admins', user.uid))
    return snapshot.exists()
  } catch {
    return false
  }
}

function hasAdminAccess(user, { refresh = false } = {}) {
  const cached = adminAccessChecks.get(user.uid)
  if (cached && !refresh) return cached

  const check = fetchAdminAccess(user).catch(() => false)
  adminAccessChecks.set(user.uid, check)
  return check
}

/**
 * Memantau status login. Callback menerima (user, isAdmin).
 */
export function watchAuthState(callback) {
  if (!auth) {
    callback(null, false)
    return () => {}
  }
  return onAuthStateChanged(auth, async (user) => {
    const isAdmin = user ? await hasAdminAccess(user) : false
    callback(user, isAdmin)
  })
}

export async function signIn(email, password) {
  if (!auth) throw new Error('Firebase belum dikonfigurasi.')
  const credential = await signInWithEmailAndPassword(auth, email, password)
  const isAdmin = await hasAdminAccess(credential.user, { refresh: true })
  if (!isAdmin) {
    const uid = credential.user.uid
    await signOut(auth)
    const error = new Error(
      `Akun ini belum diberi akses admin. Buka Firebase Console → Firestore, buat koleksi "admins", lalu tambahkan dokumen dengan ID: ${uid} (isi field bebas, misal email). Setelah itu login lagi.`,
    )
    error.code = 'app/not-admin'
    throw error
  }
  return credential.user
}

export async function signOutAdmin() {
  adminAccessChecks.clear()
  if (!auth) return
  await signOut(auth)
}
