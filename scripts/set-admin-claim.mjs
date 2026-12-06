#!/usr/bin/env node
/**
 * Memberikan custom claim `admin: true` kepada akun admin.
 *
 * Cara pakai:
 *   1. Download service account key dari Firebase Console
 *      (Project settings > Service accounts > Generate new private key).
 *   2. Simpan file JSON di LUAR folder project (jangan di-commit).
 *   3. Jalankan:
 *        GOOGLE_APPLICATION_CREDENTIALS=/path/ke/serviceAccount.json \
 *        npm run set-admin -- admin@sekolah.com
 *
 * Alternatif tanpa key file (login gcloud dulu):
 *   gcloud auth application-default login
 *   npm run set-admin -- admin@sekolah.com
 */
import { readFileSync } from 'node:fs'
import { applicationDefault, cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

const email = process.argv[2]

if (!email || !email.includes('@')) {
  console.error('Cara pakai: npm run set-admin -- email-admin@sekolah.com')
  process.exit(1)
}

const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
const credential = keyPath
  ? cert(JSON.parse(readFileSync(keyPath, 'utf8')))
  : applicationDefault()

const app = initializeApp({ credential })

try {
  const user = await getAuth(app).getUserByEmail(email)
  await getAuth(app).setCustomUserClaims(user.uid, { admin: true })
  console.log(`Custom claim admin: true diberikan kepada ${email} (uid: ${user.uid}).`)
  console.log('Minta admin logout lalu login kembali agar token baru berlaku.')
} catch (error) {
  console.error('Gagal memberikan custom claim:', error.message)
  console.error('Pastikan akun sudah dibuat di Firebase Authentication dan key valid.')
  process.exitCode = 1
}
