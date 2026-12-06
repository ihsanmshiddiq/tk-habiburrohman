# TK Habiburrohman — Website & CMS

Website resmi TK Habiburrohman (Islamic School Kindergarten) dengan public website dan admin CMS, dibangun sesuai `MASTER_PRD_TK_Habiburrohman_v2.1`.

- **Public website:** Beranda, Tentang Kami, Program, Kegiatan, Fasilitas, Galeri, Pendaftaran, FAQ, Kontak.
- **Admin CMS:** login, dashboard, CRUD konten, pengumuman, keunggulan, halaman, media library, pengaturan website.
- **Gaya visual:** Warm Botanical Modern — palet dari logo asli (Forest Green, Lotus Pink, Golden Yellow, Warm Cream).
- **Stack:** Vue 3 (Composition API), Vite, Vue Router, Firebase Authentication, Cloud Firestore, Firebase Hosting, dan Cloudinary untuk menyimpan foto.

Semua konten informatif berasal dari Firestore. Tidak ada data sekolah yang dikarang: bagian yang belum diisi menampilkan placeholder yang mudah dikenali.

---

## 1. Menjalankan project

```bash
cd tk-habiburrohman
npm install
cp .env.example .env
# isi nilai Firebase + Cloudinary di .env
npm run dev
```

Buka `http://localhost:5173`. Dashboard ada di `/admin/login`.

Build produksi:

```bash
npm run build
npm run preview
```

> Catatan: `npm install` butuh koneksi internet. Jika muncul error jaringan, ulangi perintahnya.

---

## 2. Kenapa foto pakai Cloudinary, bukan Firebase Storage?

Singkatnya: **Firebase Storage sekarang wajib paket bayar (Blaze) yang butuh kartu kredit.** Supaya tetap gratis, foto disimpan di **Cloudinary**:

- Gratis selamanya, **tanpa kartu kredit**.
- Jatah gratis 25 GB per bulan (gabungan penyimpanan + bandwidth) — untuk website TK ini sangat cukup.
- Admin tetap upload foto langsung dari halaman admin, tanpa server tambahan.

Firebase tetap dipakai untuk login, data teks/konten (Firestore), dan hosting website. Jadi **tidak ada biaya** untuk kebutuhan website ini.

---

## 3. Setup Firebase (sekitar 10 menit)

Kode integrasi Firebase sudah selesai. Anda hanya perlu membuat project, menempel konfigurasi, dan mengaktifkan layanan.

### 3.1 Buat project
1. Buka [console.firebase.google.com](https://console.firebase.google.com), klik **Add project**.
2. Beri nama (misal `tk-habiburrohman`), lanjutkan sampai selesai.

### 3.2 Daftarkan Web App & isi `.env`
1. Di halaman project, klik ikon **`</>`** (Web).
2. Beri nickname, klik **Register app**.
3. Salin nilai dari `firebaseConfig` ke file `.env` (salin dari `.env.example`):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=tk-habiburrohman.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tk-habiburrohman
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Tulis nilainya **tanpa tanda kutip**. Contoh benar:

```env
VITE_FIREBASE_PROJECT_ID=tk-habiburrohman
```

`VITE_FIREBASE_API_KEY` bukan rahasia; keamanan data diatur oleh Security Rules. Jangan pernah menaruh service account/private key di project ini.

### 3.3 Nyalakan login email/password
**Authentication** → Get started → tab **Sign-in method** → aktifkan **Email/Password**.
Jangan aktifkan registrasi publik; akun admin dibuat manual.

### 3.4 Buat database Firestore
**Firestore Database** → **Create database** → **Production mode** → region `asia-southeast2` (Jakarta) atau terdekat.

> Lewati menu **Storage** di Firebase Console. Kita tidak memakainya.

### 3.5 Pasang aturan keamanan
Pilih salah satu:

**A. Lewat CLI (disarankan)**
```bash
npx firebase-tools login
npx firebase-tools use --add        # pilih project Firebase Anda
npm run deploy:rules                # deploy Firestore rules
```

**B. Lewat Console (tanpa CLI)**
- Firestore → tab **Rules** → tempel isi `firestore.rules` → **Publish**.

Rules memastikan: pengunjung hanya bisa membaca konten `published`, dan menulis hanya admin (dokumen di koleksi `admins` atau custom claim `admin: true`). Setiap kali `firestore.rules` diubah, **publish ulang** rules-nya.

### 3.6 Jadikan akun sebagai admin

**Langkah 1 — buat akunnya** (semua orang yang mau jadi admin):
Firebase Console → **Authentication** → **Users** → **Add user** → isi email dan password.

**Langkah 2 — daftarkan sebagai admin.** Pilih salah satu cara:

**Cara A — lewat browser, tanpa terminal (disarankan)**

1. Di tab **Authentication → Users**, salin **UID** akun tadi (deretan huruf/angka di kolom UID).
2. Buka **Firestore Database** → **Start collection** (atau **+ Add collection** bila database sudah ada) → **Collection ID:** `admins` → **Next**.
3. Di kolom **Document ID**, tempel UID tadi (jangan pilih *Auto-ID*).
4. Tambah satu field bebas, misal **Field** `email`, **Value** email admin → **Save**.
5. Login di `/admin/login`. Selesai.

Untuk menambah admin lain, ulangi langkah 1–2 dengan UID orang tersebut. Untuk mencabut akses, hapus dokumennya di koleksi `admins`.

**Cara B — custom claim `admin: true` (lanjutan, butuh terminal)**

1. Buka **Project settings** → **Service accounts** → **Generate new private key**. Simpan file JSON **di luar folder project** (jangan di-commit).
2. Jalankan (contoh Git Bash di Windows):

   ```bash
   GOOGLE_APPLICATION_CREDENTIALS="/c/Users/NAMA/Downloads/serviceAccount.json" \
   npm run set-admin -- admin@sekolah.com
   ```

3. Logout lalu login ulang agar token baru berlaku.

> Cara A dan B sama-sama sah. Kode menganggap admin bila salah satunya terpenuhi, dan Security Rules memakai aturan yang sama.

---

## 4. Setup Cloudinary untuk upload foto (sekitar 5 menit)

1. Buka [cloudinary.com/users/register_free](https://cloudinary.com/users/register_free), daftar pakai email/Google. **Tidak perlu kartu kredit.**
2. Di **Dashboard**, catat **Cloud name** (contoh: `dxxxxxx`).
3. Klik ikon **gear/Settings** → **Upload** → scroll ke **Upload presets** → **Add upload preset**:
   - **Preset name:** `tk-habiburrohman`
   - **Signing Mode:** **Unsigned** (penting — kalau Signed, upload dari browser akan gagal)
   - **Folder:** `tk-habiburrohman` (opsional, biar rapi)
   - **Allowed formats:** `jpg,png,webp` dan **Max file size:** `5000000` (opsional, pengaman tambahan)
   - Klik **Save**.
4. Tambahkan ke `.env`:

```env
VITE_CLOUDINARY_CLOUD_NAME=nama-cloud-anda
VITE_CLOUDINARY_UPLOAD_PRESET=tk-habiburrohman
```

5. Hentikan `npm run dev` lalu jalankan lagi (Vite perlu membaca `.env` baru).
6. Tes: login admin → **Media Library** → **Unggah media**. Kalau foto muncul, berarti sudah beres.

Catatan: preset *unsigned* memang bisa dipakai siapa pun yang tahu namanya. Untuk website TK ini wajar dan aman selama preset dibatasi format + ukuran (langkah 3). Foto juga tidak bisa dihapus dari browser karena butuh signature; menghapus media di CMS hanya menghapus datanya, file aslinya dibersihkan manual di dashboard Cloudinary bila perlu.

---

## 5. Alur draft → publish

- Draft disimpan di koleksi terpisah `drafts` (ID `{collection}__{docId}`), sehingga **tidak mungkin terbaca publik** meskipun dokumen sudah pernah terbit.
- `Simpan Draft` hanya memperbarui draft; versi publik tidak berubah.
- `Terbitkan` menyalin isi form ke dokumen publik (`status: "published"`) lalu menghapus draft.
- `Tarik dari publik` mengubah status dokumen menjadi draft; versi terakhir tetap tersimpan dan bisa diterbitkan lagi.
- Preview di editor memakai data form (termasuk draft), dengan tampilan desktop/mobile.

## 6. Struktur data Firestore

| Koleksi | Isi | Status publikasi |
| --- | --- | --- |
| `siteSettings/main` | identitas, kontak, sosial, footer, SEO | langsung tampil |
| `pages/about` | profil, sejarah, visi, misi, nilai | `status` |
| `admission/info` | persyaratan, jadwal, biaya, alur | `status` |
| `programs` | title, slug, description, imageUrl, sortOrder | `status` |
| `activities` | title, slug, description, date, thumbnailUrl, images[] | `status` |
| `facilities` | name, description, imageUrl, sortOrder | `status` |
| `gallery` | imageUrl, title, category, imageAlt, sortOrder | `status` |
| `announcements` | title, body, date | `status` |
| `faqs` | question, answer, sortOrder | `status` |
| `highlights` | title, description, icon, sortOrder | `status` |
| `media` | url, storagePath, name, size, contentType, caption, alt | admin saja |
| `drafts` | collection, docId, data, updatedAt | admin saja |

Field umum: `status`, `sortOrder`, `createdAt`, `updatedAt` (Firestore Timestamp). `media.storagePath` berisi `public_id` dari Cloudinary. URL foto berbentuk `https://res.cloudinary.com/<cloud>/image/upload/...`.

## 7. Struktur folder

```
src/
  assets/ components/{common,public,admin,editor} layouts/ views/{public,admin}
  router/ composables/ services/{auth,content,storage,media,site}
  firebase/ config/ utils/ styles/
scripts/set-admin-claim.mjs
firestore.rules  firebase.json  firestore.indexes.json
```

`services/storage.js` berisi upload gambar ke Cloudinary (bukan Firebase Storage).

## 8. Keamanan

- Otorisasi admin memakai koleksi `admins` (dokumen ber-ID UID) atau custom claim `admin: true`; Vue Router guard hanya mengatur navigasi, keputusan sebenarnya ada di Security Rules.
- Publik hanya dapat membaca dokumen `published`; `drafts` dan `media` tertutup untuk publik.
- Upload dibatasi JPEG/PNG/WebP maksimal 5 MB (validasi di browser), plus batas format/ukuran di upload preset Cloudinary.
- Dashboard `/admin` diberi `noindex` dan dilarang di `robots.txt`.
- Tidak ada service account/private key di repository. File `.env` di-ignore.
- API key Firebase dan cloud name Cloudinary memang publik untuk aplikasi web; data tetap aman karena rules. Yang **tidak boleh** dibagikan adalah API secret Cloudinary dan service account Firebase.

## 9. Troubleshooting

| Masalah | Penyebab & solusi |
| --- | --- |
| `Missing or insufficient permissions` | Rules belum di-publish ulang setelah diubah, atau akun belum terdaftar sebagai admin. Publish rules, daftarkan admin (3.6), logout–login. |
| `Akun ini belum diberi akses admin` | Akun sudah ada di Authentication, tapi belum terdaftar sebagai admin. Buat dokumen di koleksi `admins` dengan ID = UID akun (langkah 3.6 cara A), lalu login lagi. |
| Login berhasil tetapi kembali ke halaman login | Sama seperti di atas: tanda admin belum ada, atau rules belum di-publish ulang. |
| Konten tidak tampil di website | Dokumen masih draft. Buka editor → **Terbitkan**. |
| Upload foto gagal / "Cloudinary menolak unggahan" | Upload preset belum **Unsigned**, atau nama cloud/preset di `.env` salah. Perbaiki lalu restart `npm run dev`. |
| Upload foto gagal / "belum diatur" | `VITE_CLOUDINARY_CLOUD_NAME` / `VITE_CLOUDINARY_UPLOAD_PRESET` masih kosong di `.env`. |
| Foto lama hilang setelah hapus media | Media masih dipakai konten; perhatikan peringatan referensi di Media Library atau unggah ulang. |
| Error jaringan saat `npm install` | Ulangi perintah; pastikan koneksi stabil. |
| Halaman detail 404 setelah ganti slug | Slug lama berubah; gunakan slug baru dari editor. |
| Lupa password admin | Reset melalui Firebase Console → Authentication → Users → menu ⋮ → **Reset password**. Custom claim tetap tersimpan. |

## 10. Deploy website

1. Pastikan `.firebaserc` berisi project ID Anda (dibuat oleh `firebase-tools use --add`).
2. Jalankan:

```bash
npm run deploy        # build + deploy Hosting
```

Lalu tambahkan domain Firebase Hosting (`*.web.app`) di DNS/domain sekolah bila sudah tersedia. Ganti `https://DOMAIN-ANDA` di `public/sitemap.xml` setelah domain final ditentukan.

## 11. Keputusan & hal yang belum final (sesuai PRD)

- **Dipilih:** JavaScript (PRD membolehkan JS/TS; TypeScript direkomendasikan untuk pengembangan lanjut), editor teks polos dengan pemisahan paragraf (library rich text belum final), tanpa UI library tambahan, dan Cloudinary sebagai pengganti Firebase Storage yang berbayar.
- **Belum final:** TypeScript, prerendering/SSR, library rich text, domain, konfigurasi production, dan desain final token bila ada revisi dari sekolah.
- **SEO saat ini:** title/meta dinamis, Open Graph, semantic HTML, sitemap statis, robots, noindex dashboard. Prerendering belum diterapkan (bukan kebutuhan MVP).
- **Pendaftaran:** tanpa formulir internal, CTA diarahkan ke WhatsApp sesuai PRD.
