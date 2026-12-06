import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '@/firebase'

export async function fetchSiteSettings() {
  if (!db) return null
  const snapshot = await getDoc(doc(db, 'siteSettings', 'main'))
  return snapshot.exists() ? snapshot.data() : null
}

export async function saveSiteSettings(data) {
  if (!db) throw new Error('Firebase belum dikonfigurasi.')
  await setDoc(
    doc(db, 'siteSettings', 'main'),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function fetchAdmissionInfo() {
  if (!db) return null
  const snapshot = await getDoc(doc(db, 'admission', 'info'))
  if (!snapshot.exists()) return null
  const data = snapshot.data()
  return data.status === 'published' ? data : null
}
