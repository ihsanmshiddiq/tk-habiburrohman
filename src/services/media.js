import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore'
import { db } from '@/firebase'
import { deleteStorageFile } from './storage'

export async function listMedia() {
  if (!db) throw new Error('Firebase belum dikonfigurasi.')
  const snapshot = await getDocs(collection(db, 'media'))
  return snapshot.docs
    .map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
}

export async function addMediaRecord({ url, storagePath, name, size, contentType, alt = '', caption = '' }) {
  if (!db) throw new Error('Firebase belum dikonfigurasi.')
  const record = {
    url,
    storagePath,
    name: name || '',
    size: size || 0,
    contentType: contentType || '',
    alt,
    caption,
    createdAt: serverTimestamp(),
  }
  const created = await addDoc(collection(db, 'media'), record)
  return { id: created.id, ...record }
}

export async function updateMediaRecord(id, data) {
  if (!db) throw new Error('Firebase belum dikonfigurasi.')
  await updateDoc(doc(db, 'media', id), { ...data, updatedAt: serverTimestamp() })
}

export async function deleteMediaRecord(media) {
  if (!db) throw new Error('Firebase belum dikonfigurasi.')
  if (media.storagePath) await deleteStorageFile(media.storagePath)
  await deleteDoc(doc(db, 'media', media.id))
}

/**
 * Mencari pemakaian gambar pada konten, draft, dan pengaturan.
 * Dipakai sebelum menghapus media agar admin mendapat konfirmasi.
 */
export async function findMediaUsage(url) {
  if (!db || !url) return []
  const checks = [
    { label: 'Program', collectionName: 'programs', field: 'imageUrl' },
    { label: 'Kegiatan (thumbnail)', collectionName: 'activities', field: 'thumbnailUrl' },
    { label: 'Kegiatan (foto pendukung)', collectionName: 'activities', field: 'images', array: true },
    { label: 'Fasilitas', collectionName: 'facilities', field: 'imageUrl' },
    { label: 'Galeri', collectionName: 'gallery', field: 'imageUrl' },
    { label: 'Halaman', collectionName: 'pages', field: 'imageUrl' },
  ]

  const results = await Promise.all(
    checks.map(async (check) => {
      try {
        const snapshot = await getDocs(collection(db, check.collectionName))
        const count = snapshot.docs.filter((item) => {
          const value = item.data()[check.field]
          if (check.array) return Array.isArray(value) && value.includes(url)
          return value === url
        }).length
        return count ? { label: check.label, count } : null
      } catch {
        return null
      }
    }),
  )

  let draftCount = 0
  try {
    const drafts = await getDocs(collection(db, 'drafts'))
    draftCount = drafts.docs.filter((item) => JSON.stringify(item.data().data || {}).includes(url)).length
  } catch {
    draftCount = 0
  }
  if (draftCount) results.push({ label: 'Draft yang belum diterbitkan', count: draftCount })

  try {
    const settings = await getDoc(doc(db, 'siteSettings', 'main'))
    if (settings.exists()) {
      const data = settings.data()
      if (data.logoUrl === url || data.faviconUrl === url) {
        results.push({ label: 'Pengaturan website', count: 1 })
      }
    }
  } catch {
    /* diabaikan */
  }

  return results.filter(Boolean)
}
