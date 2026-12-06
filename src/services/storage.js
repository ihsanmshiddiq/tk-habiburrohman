/**
 * Upload gambar memakai Cloudinary (gratis, tanpa kartu kredit).
 * Unggahan dilakukan langsung dari browser memakai "unsigned upload preset",
 * jadi tidak perlu server maupun Firebase Storage yang berbayar.
 *
 * Isi di file .env:
 *   VITE_CLOUDINARY_CLOUD_NAME=nama-cloud-anda
 *   VITE_CLOUDINARY_UPLOAD_PRESET=preset-unsigned-anda
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || ''
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || ''

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const isMediaUploadConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET)

export function validateImage(file) {
  if (!file) return 'Pilih file gambar terlebih dahulu.'
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Format harus JPEG, PNG, atau WebP.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'Ukuran gambar maksimal 5 MB.'
  }
  return null
}

/**
 * Upload gambar ke Cloudinary dengan progres.
 * @returns {Promise<{url: string, storagePath: string, size: number, contentType: string}>}
 */
export function uploadSchoolImage(file, folder = 'media', onProgress = () => {}) {
  const validation = validateImage(file)
  if (validation) return Promise.reject(new Error(validation))

  if (!isMediaUploadConfigured) {
    return Promise.reject(
      new Error(
        'Upload gambar belum diatur. Isi VITE_CLOUDINARY_CLOUD_NAME dan VITE_CLOUDINARY_UPLOAD_PRESET di file .env, lalu restart npm run dev.',
      ),
    )
  }

  const form = new FormData()
  form.append('file', file)
  form.append('upload_preset', UPLOAD_PRESET)
  // asset_folder & tags termasuk parameter yang diizinkan untuk unsigned upload.
  form.append('asset_folder', `tk-habiburrohman/${folder}`)
  form.append('tags', `tk-habiburrohman,${folder}`)

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest()
    request.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`)

    request.upload.onprogress = (event) => {
      if (!event.lengthComputable) return
      onProgress(Math.round((event.loaded / event.total) * 100))
    }

    request.onload = () => {
      let data = null
      try {
        data = JSON.parse(request.responseText || '{}')
      } catch {
        data = null
      }

      if (request.status >= 200 && request.status < 300 && data?.secure_url) {
        onProgress(100)
        resolve({
          url: data.secure_url,
          storagePath: data.public_id || '',
          size: file.size,
          contentType: file.type,
        })
        return
      }

      if (request.status === 400 || request.status === 401) {
        reject(
          new Error(
            'Cloudinary menolak unggahan. Periksa nama cloud dan upload preset (harus unsigned) di file .env.',
          ),
        )
        return
      }
      reject(new Error(`Upload gagal (kode ${request.status}). Coba lagi sebentar.`))
    }

    request.onerror = () => reject(new Error('Koneksi terputus saat mengunggah gambar.'))
    request.send(form)
  })
}

/**
 * Menghapus file di Cloudinary dari browser butuh "signature" rahasia,
 * jadi fungsi ini sengaja tidak menghapus apa pun. Record media tetap
 * dihapus dari Firestore; file aslinya bisa dibersihkan lewat dashboard
 * Cloudinary (Media Library) bila perlu.
 */
export async function deleteStorageFile() {
  return false
}
