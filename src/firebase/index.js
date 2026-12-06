import { getApps, initializeApp } from 'firebase/app'
import { browserLocalPersistence, getAuth, setPersistence } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { firebaseConfig, isFirebaseConfigured } from './config'

let app = null
let auth = null
let db = null

if (isFirebaseConfigured) {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
  auth = getAuth(app)
  // Sesi tetap aktif setelah browser ditutup (persistent session).
  setPersistence(auth, browserLocalPersistence).catch(() => {})
  db = getFirestore(app)
}

export { app, auth, db, isFirebaseConfigured }
