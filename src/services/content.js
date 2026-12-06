import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '@/firebase'

export const DRAFTS_COLLECTION = 'drafts'

function requireDb() {
  if (!db) {
    throw new Error('Firebase belum dikonfigurasi. Isi file .env lalu muat ulang halaman.')
  }
}

function toItem(snapshot) {
  return { id: snapshot.id, ...snapshot.data() }
}

export function sortContent(items, mode = 'sortOrder') {
  const list = [...items]
  if (mode === 'date') {
    return list.sort((a, b) => {
      const timeA = a.date?.toMillis?.() ?? new Date(a.date || 0).getTime()
      const timeB = b.date?.toMillis?.() ?? new Date(b.date || 0).getTime()
      return (timeB || 0) - (timeA || 0)
    })
  }
  return list.sort((a, b) => {
    const orderA = Number(a.sortOrder ?? 0)
    const orderB = Number(b.sortOrder ?? 0)
    if (orderA !== orderB) return orderA - orderB
    return String(a.title || a.name || '').localeCompare(String(b.title || b.name || ''), 'id')
  })
}

/* ---------- Publik ---------- */

export async function listPublished(name) {
  requireDb()
  const snapshot = await getDocs(query(collection(db, name), where('status', '==', 'published')))
  return sortContent(snapshot.docs.map(toItem), name === 'activities' ? 'date' : 'sortOrder')
}

export async function findPublishedBySlug(name, slug) {
  requireDb()
  const snapshot = await getDocs(
    query(collection(db, name), where('slug', '==', slug), where('status', '==', 'published')),
  )
  if (snapshot.empty) return null
  return toItem(snapshot.docs[0])
}

export async function getPublishedDoc(name, id) {
  requireDb()
  try {
    const snapshot = await getDoc(doc(db, name, id))
    if (!snapshot.exists()) return null
    const data = snapshot.data()
    if (data.status !== 'published') return null
    return { id: snapshot.id, ...data }
  } catch (error) {
    // Dokumen draft/milik admin tidak boleh dibaca publik — perlakukan sebagai kosong.
    if (error?.code === 'permission-denied') return null
    throw error
  }
}

export async function getPublicDoc(name, id) {
  return getPublishedDoc(name, id)
}

/* ---------- Admin ---------- */

export async function listAdminDocs(name) {
  requireDb()
  const snapshot = await getDocs(collection(db, name))
  return sortContent(snapshot.docs.map(toItem), 'sortOrder')
}

export async function getAdminDoc(name, id) {
  requireDb()
  const snapshot = await getDoc(doc(db, name, id))
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null
}

export function newContentId(name) {
  requireDb()
  return doc(collection(db, name)).id
}

export function draftKey(name, id) {
  return `${name}__${id}`
}

export async function getDraft(name, id) {
  requireDb()
  const snapshot = await getDoc(doc(db, DRAFTS_COLLECTION, draftKey(name, id)))
  return snapshot.exists() ? snapshot.data() : null
}

export async function listDrafts(name) {
  requireDb()
  const snapshot = await getDocs(
    query(collection(db, DRAFTS_COLLECTION), where('collection', '==', name)),
  )
  return snapshot.docs.map((draft) => {
    const data = draft.data()
    return { id: data.docId, data: data.data || {}, updatedAt: data.updatedAt }
  })
}

export async function listAllDrafts() {
  requireDb()
  const snapshot = await getDocs(collection(db, DRAFTS_COLLECTION))
  return snapshot.docs.map((draft) => ({ id: draft.id, ...draft.data() }))
}

export async function saveDraft(name, id, data) {
  requireDb()
  await setDoc(doc(db, DRAFTS_COLLECTION, draftKey(name, id)), {
    collection: name,
    docId: id,
    data,
    updatedAt: serverTimestamp(),
  })
}

export async function removeDraft(name, id) {
  if (!db) return
  await deleteDoc(doc(db, DRAFTS_COLLECTION, draftKey(name, id)))
}

export async function publishContent(name, id, data, existing = null) {
  requireDb()
  const payload = {
    ...data,
    status: 'published',
    updatedAt: serverTimestamp(),
    createdAt: existing?.createdAt ?? serverTimestamp(),
  }
  await setDoc(doc(db, name, id), payload)
  await removeDraft(name, id)
  return payload
}

export async function unpublishContent(name, id, data = {}) {
  requireDb()
  await setDoc(
    doc(db, name, id),
    { ...data, status: 'draft', updatedAt: serverTimestamp() },
    { merge: true },
  )
}

export async function deleteContent(name, id) {
  requireDb()
  await deleteDoc(doc(db, name, id))
  await removeDraft(name, id)
}

export async function isSlugTaken(name, slug, exceptId = null) {
  requireDb()
  const snapshot = await getDocs(query(collection(db, name), where('slug', '==', slug)))
  return snapshot.docs.some((item) => item.id !== exceptId)
}

export async function fetchAllContentForUsageScan() {
  requireDb()
  const names = ['programs', 'activities', 'facilities', 'gallery', 'pages', 'announcements']
  const results = await Promise.all(
    names.map(async (name) => {
      try {
        const snapshot = await getDocs(collection(db, name))
        return { name, docs: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })) }
      } catch {
        return { name, docs: [] }
      }
    }),
  )
  return results
}

export async function touchDoc(name, id) {
  requireDb()
  await updateDoc(doc(db, name, id), { updatedAt: serverTimestamp() })
}
