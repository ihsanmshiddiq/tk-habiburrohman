# TK Habiburrohman — Website & CMS

Website resmi TK Habiburrohman (Islamic School Kindergarten): satu website publik untuk orang tua, dan satu panel admin (CMS) untuk sekolah mengubah isi website tanpa menyentuh kode.

- **Website live:** https://tk-hbbr.web.app
- **Panel admin:** https://tk-hbbr.web.app/admin/login
- **Repositori:** https://github.com/ihsanmshiddiq/tk-habiburrohman

| Bagian | Isi |
| --- | --- |
| Website publik | Beranda, Tentang Kami, Program, Kegiatan, Fasilitas, Galeri, Pendaftaran, FAQ, Kontak |
| Panel admin | Login, dashboard, kelola konten, editor, media library, pengaturan website |
| Teknologi | Vue 3 (Composition API), Vite, Vue Router, Firebase Auth, Cloud Firestore, Firebase Hosting, Cloudinary |

Dibangun mengikuti `MASTER_PRD_TK_Habiburrohman_v2.1`. **Tidak ada data sekolah yang dikarang**: bagian yang belum diisi menampilkan penanda "Konten belum tersedia", jadi pengunjung tidak membaca informasi palsu.

---

## Daftar isi

1. [Cara kerja singkat](#1-cara-kerja-singkat)
2. [Struktur folder](#2-struktur-folder)
3. [Keputusan teknis dan alasannya](#3-keputusan-teknis-dan-alasannya)
4. [Aksesibilitas](#4-aksesibilitas)
5. [Efisiensi dan performa](#5-efisiensi-dan-performa)
6. [Keamanan](#6-keamanan)
7. [SEO](#7-seo)
8. [Menjalankan project](#8-menjalankan-project)
9. [Model data Firestore](#9-model-data-firestore)
10. [Deploy dan operasional](#10-deploy-dan-operasional)
11. [Troubleshooting](#11-troubleshooting)
12. [Yang belum final](#12-yang-belum-final)

---

## 1. Cara kerja singkat

Semua teks dan foto berasal dari Firestore. Tidak ada teks sekolah yang ditulis di dalam kode.

```
Admin (browser)
   │  isi form / unggah foto
   ├──► Cloudinary        (foto disimpan di sini)
   └──► Firestore         (teks + URL foto)
             │
             ▼
Pengunjung (browser)
   └── membaca Firestore langsung, tanpa server perantara
```

Karena browser membaca Firestore langsung, **tidak ada server aplikasi** yang perlu dirawat, dan biayanya nol. Yang menjaga data tetap aman adalah Security Rules (lihat [bagian 6](#6-keamanan)), bukan kode frontend.

Alur penulisan konten:

- **Simpan draft** → ditulis ke koleksi `drafts` (khusus admin).
- **Terbitkan** → disalin ke koleksi publik dengan `status: "published"`, lalu draft dihapus.
- **Tarik dari publik** → status dokumen publik diubah menjadi draft.

---

## 2. Struktur folder

```
src/
  App.vue                 favicon global, pemuatan pengaturan, toast
  main.js                 titik masuk aplikasi
  layouts/                PublicLayout (header + footer), AdminLayout (sidebar)
  views/public/           satu file per halaman publik
  views/admin/            login, dashboard, modul konten, editor, media, pengaturan
  components/common/      tombol, input, dialog, gambar, state kosong/loading/error
  components/public/      header, footer, kartu konten, lightbox galeri
  composables/            useAuth, useSiteSettings, useToast
  services/               auth, content, media, site, storage
  firebase/               inisialisasi SDK + pemeriksaan konfigurasi
  utils/                  seo, format, pemetaan field
  styles/tokens.css       warna, radius, bayangan, font
  styles/base.css         reset, tipografi, fokus, skip link
scripts/set-admin-claim.mjs
firestore.rules  firebase.json  firestore.indexes.json
```

Aturan yang dipakai: satu halaman = satu file; logika data selalu di `services/`, bukan di dalam komponen; komponen kecil yang dipakai ulang masuk `components/common/`.

---

## 3. Keputusan teknis dan alasannya

### 3.1 Vue 3 Composition API + Vite, tanpa TypeScript

- **Vue 3** diminta PRD. Composition API dipakai karena logika yang dipakai bersama (login, pengaturan) bisa dipisah ke `composables/` dan dipakai ulang oleh banyak halaman.
- **Vite** memberi server pengembangan yang cepat dan hasil build statis (HTML/CSS/JS) yang bisa diunggah ke hosting mana pun. Tidak perlu Node di server produksi.
- **JavaScript, bukan TypeScript**: PRD membolehkan keduanya, dan sekolah perlu mudah membaca serta mengubah kode ini nanti. TypeScript menambah keamanan tipe, tetapi juga menambah lapisan yang harus dipelajari. Bila proyek tumbuh, TypeScript bisa ditambahkan bertahap.

### 3.2 Tanpa library UI, cukup token CSS

Semua warna, radius, ukuran, dan bayangan disimpan di `styles/tokens.css` sebagai variabel CSS. Alasannya:

- **Konsisten:** satu perubahan warna langsung berlaku di seluruh website.
- **Ringan:** tidak ada library komponen sebesar ratusan kilobyte ikut terkirim.
- **Mudah diganti:** bila sekolah minta revisi desain, yang diubah satu file, bukan puluhan komponen.

Palet diambil dari logo asli (Forest Green `#27652C`, Lotus Pink, Golden Yellow, Warm Cream), sesuai tema "Warm Botanical Modern" di PRD.

### 3.3 Foto di Cloudinary, bukan Firebase Storage

Ini keputusan yang paling berdampak pada biaya. Sejak 2024, **Firebase Storage mewajibkan paket Blaze yang memerlukan kartu kredit.** Sekolah tidak seharusnya perlu memasang kartu kredit untuk mengunggah foto.

Yang dipakai **Cloudinary dengan unsigned upload preset**:

- Gratis dan **tanpa kartu kredit**.
- Unggahan langsung dari browser, jadi tetap **tanpa server**.
- Admin mengunggah seperti biasa dari halaman **Media Library**; alamat fotonya otomatis disimpan di Firestore.

Konsekuensi yang disadari dan diterima: preset *unsigned* bisa dipakai siapa pun yang tahu namanya. Karena itu preset dibatasi (format `jpg,png,webp`, maksimal beberapa MB) dan validasi yang sama juga dilakukan di browser sebelum unggah. Foto juga **tidak bisa dihapus dari browser** (perlu tanda tangan rahasia), jadi menghapus media di CMS hanya menghapus catatannya; file aslinya dibersihkan di dashboard Cloudinary bila perlu.

### 3.4 Admin dikenali lewat dua jalur

Sebuah akun dianggap admin bila memenuhi **salah satu** syarat:

1. Punya custom claim `admin: true` (cara lanjutan, lewat `npm run set-admin`).
2. Punya dokumen di koleksi `admins` dengan **ID dokumen = UID akun**.

Jalur kedua sengaja dibuat karena membuat dokumen di Firebase Console **tidak butuh terminal maupun service account** — bisa dilakukan staf sekolah dari browser. Jalur pertama tetap tersedia untuk yang lebih teknis. Security Rules memakai aturan yang sama, jadi tidak ada celah antara tampilan dan database.

### 3.5 Draft disimpan di koleksi terpisah

Draft disimpan di `drafts` (ID `{collection}__{docId}`), bukan di dokumen yang sama dengan tanda `status: "draft"`. Alasannya:

- **Aman:** dokumen yang tidak berada di koleksi publik tidak mungkin terbaca pengunjung, walaupun nanti aturan dilonggarkan.
- **Sederhana:** dokumen publik selalu berarti "yang boleh dilihat". Tidak ada risiko draft ikut tampil karena salah filter.
- **Preview tetap bisa:** editor menyusun pratinjau dari isi form (termasuk draft), jadi admin tetap bisa melihat hasil sebelum terbit.

### 3.6 Security Rules adalah sumber kebenaran

Guard di Vue Router **hanya mengatur navigasi** supaya pengalaman pengguna rapi. Keputusan sebenarnya boleh-tidaknya membaca/menulis ada di `firestore.rules`. Alasannya jelas: kode frontend bisa diubah siapa pun di browser, sedangkan rules berjalan di server Google. Siapa pun yang memaksa membuka `/admin` tanpa akun admin tetap tidak bisa membaca data apa pun.

### 3.7 Semua route dimuat terpisah (lazy loading)

Setiap halaman diimpor dengan `() => import(...)`. Pengunjung beranda tidak perlu mengunduh kode halaman Galeri, FAQ, apalagi seluruh panel admin. Hasilnya: kode awal lebih kecil, halaman pertama lebih cepat tampil.

### 3.8 Satu halaman aplikasi (SPA) tanpa SSR

Seluruh situs adalah satu aplikasi Vue yang berpindah halaman tanpa memuat ulang dokumen. Kelebihan: perpindahan halaman sangat cepat. Kekurangan: HTML awal berisi kerangka kosong, sehingga mesin pencari dan pratinjau tautan perlu menjalankan JavaScript.

Untuk situs TK yang kontennya sedikit dan berubah jarang, ini pertukaran yang wajar, dan PRD menempatkan prerendering sebagai bukan kebutuhan MVP. Bila nanti SEO menjadi prioritas, prerendering bisa ditambahkan tanpa mengubah struktur halaman.

---

## 4. Aksesibilitas

Situs sekolah dipakai orang tua dan guru dengan beragam perangkat dan kemampuan. Beberapa hal yang sengaja dikerjakan:

| Hal | Alasan |
| --- | --- |
| **Skip link** ("Lewati ke konten utama") | Pengguna keyboard tidak perlu melewati 8 menu di setiap halaman. Muncul saat menerima fokus. |
| **`:focus-visible` 3px** | Penanda fokus jelas terlihat. Orang yang menavigasi dengan Tab selalu tahu posisinya. |
| `<html lang="id">` | Pembaca layar memakai pelafalan bahasa Indonesia yang benar. |
| **`aria-expanded` + `aria-controls` pada tombol menu** | Pembaca layar mengumumkan menu terbuka atau tertutup, bukan sekadar "tombol". |
| **Tombol Escape menutup menu dan lightbox** | Kebiasaan umum pengguna keyboard; tidak perlu mencari tombol tutup. |
| **Lightbox: `role="dialog"`, `aria-modal`, fokus pindah ke tombol tutup, panah kiri/kanan untuk berpindah foto** | Galeri tetap bisa dipakai tanpa mouse. |
| **Teks alternatif foto** (`alt`, field `imageAlt`) | Pembaca layar menjelaskan isi foto. Bila foto belum ada, muncul kotak dengan `role="img"` dan label "belum tersedia" agar tidak terbaca sebagai gambar rusak. |
| **`prefers-reduced-motion`** | Pengguna yang sensitif terhadap gerakan tidak mendapat animasi dan gulir halus. |
| **Kontras warna** | Sudah diukur: teks utama **11,85:1** (`#25352b` di atas krem), teks sekunder **7,17:1**, teks putih di tombol hijau **7,04:1** — semuanya di atas batas WCAG AA (4,5:1). Satu warna belum lolos: `--muted` di atas krem hanya **4,33:1**; dipakai untuk teks kecil seperti tagline dan keterangan. Perlu digelapkan sedikit (lihat [bagian 12](#12-yang-belum-final)). |
| **Target sentuh ±42–48px** | Tombol menu dan ikon cukup besar untuk jari, tidak hanya kursor. |
| **`text-wrap: balance` / `pretty`** | Judul dan paragraf tidak menyisakan satu kata menggantung, lebih mudah dibaca. |
| **`scroll-padding-top` setinggi header** | Judul bagian tidak tertutup header lengket saat melompat ke tautan `#`. |
| **Struktur semantik** (`header`, `nav`, `main`, `footer`, `h1`–`h3`) | Navigasi pembaca layar mengikuti struktur halaman. |

Yang belum dilakukan: audit dengan pembaca layar sungguhan (NVDA/TalkBack) dan pemeriksaan kontras otomatis untuk seluruh komponen.

---

## 5. Efisiensi dan performa

Prinsipnya: **baca data sesedikit mungkin, kirim byte sesedikit mungkin.**

| Keputusan | Alasan dan dampak |
| --- | --- |
| **Pengaturan website dimuat sekali per sesi** (`useSiteSettings`, penanda `loaded`) | Sebelumnya setiap halaman bisa meminta dokumen yang sama. Sekarang header, footer, WhatsApp, dan favicon memakai satu hasil. |
| **Hasil cek admin disimpan per UID** (`adminAccessChecks`) | Saat login, pengecekan akses dulu bisa terjadi dua kali. Sekarang sekali, lalu dipakai ulang. Token dibaca dari cache; paksaan refresh hanya saat login. |
| **Semua route dipecah otomatis** | Bundel utama tidak memuat kode admin. Halaman yang belum dibuka tidak diunduh. |
| **`loading="lazy"` + `decoding="async"` pada semua foto** (`SmartImage`) | Foto di bawah layar tidak diminta lebih awal, jadi kuota dan waktu muat awal lebih hemat. |
| **`aspect-ratio` pada wadah foto** | Tata letak tidak "melompat" saat foto selesai dimuat (menghindari CLS). |
| **`preconnect` ke Google Fonts** | Koneksi ke server font dibuka lebih awal, teks tidak berkedip tanpa gaya. |
| **Target build `es2020`** | Kode modern tidak dibesarkan kembali oleh polyfill yang tidak perlu. |
| **Aset JS/CSS di-cache 1 tahun `immutable`, HTML `no-cache`** (`firebase.json`) | Nama file aset berisi hash, jadi aman di-cache permanen. HTML selalu segar, sehingga deploy baru langsung terlihat. |
| **CDN Firebase Hosting** | File diambil dari titik terdekat pengunjung, bukan dari satu server. |
| **Unggahan foto memakai `XMLHttpRequest`** | Hanya cara ini yang memberi progres unggah; admin melihat persentase, bukan layar diam. |
| **`media` dan `drafts` hanya bisa dibaca admin** | Daftar media tidak pernah dikirim ke pengunjung biasa. |

Angka saat ini: bundel utama **816 kB (221 kB setelah kompresi)**, total isi situs **1,5 MB** — dan itu termasuk seluruh halaman. Foto tidak ikut, karena disimpan di Cloudinary.

Yang **belum** dioptimalkan:

- Bundel utama masih memuat SDK Firebase. Bundle itu bisa dikecilkan dengan impor per-modul atau dengan memuat SDK setelah tampilan awal muncul.
- URL foto Cloudinary belum memakai transformasi (`f_auto`, `q_auto`, lebar sesuai layar). Saat ini file asli yang dikirim. Ini penghematan kuota terbesar berikutnya.
- Gambar belum dibuat dalam beberapa ukuran (`srcset`).
- Uji kecepatan dengan Lighthouse belum dijalankan.

---

## 6. Keamanan

### 6.1 Aturan database (`firestore.rules`)

- Pengunjung hanya bisa **membaca** dokumen berstatus `published`.
- `drafts` dan `media` hanya untuk admin.
- Menulis konten hanya boleh admin.
- Dokumen `admins/{uid}` hanya bisa dibaca pemiliknya sendiri (untuk memeriksa status).
- `siteSettings` boleh dibaca publik (dibutuhkan header/footer), ditulis hanya admin.
- Penutup `match /{document=**} { allow read, write: if false }` menolak semua koleksi yang tidak disebut, sehingga koleksi baru tidak otomatis terbuka.

### 6.2 Header keamanan HTTP

Diatur di `firebase.json` dan **sudah diverifikasi aktif di situs online**:

```
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: SAMEORIGIN
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin-allow-popups
Strict-Transport-Security: ... (otomatis dari Firebase Hosting)
```

`Cross-Origin-Opener-Policy` sengaja memakai `same-origin-allow-popups`, bukan `same-origin`, supaya login popup Firebase tidak rusak.

Belum dipasang: `Content-Security-Policy`. Header ini paling kuat menahan penyisipan skrip, tetapi paling mudah merusak situs karena harus mengizinkan Cloudinary, Firebase, dan Google Fonts sekaligus. Perlu uji browser sebelum dipasang.

### 6.3 Unggahan foto

- Validasi di browser: hanya JPEG/PNG/WebP, maksimal 5 MB.
- Pembatasan yang sama diulang di upload preset Cloudinary, sehingga tetap berlaku walau validasi browser dilewati.
- Unggahan tidak menyentuh server sendiri, jadi tidak ada celah unggah file berbahaya ke hosting.

### 6.4 Rahasia

- `.env` di-ignore Git; hanya `.env.example` yang masuk repositori.
- `VITE_FIREBASE_API_KEY` dan cloud name Cloudinary **memang publik** pada aplikasi web dan tidak berbahaya; keamanan data bergantung pada rules.
- Yang **tidak boleh** dibagikan: API secret Cloudinary dan service account Firebase. Tidak ada keduanya di repositori.
- Dashboard `/admin` diberi `noindex, nofollow` dan ditolak di `robots.txt`.

---

## 7. SEO

- Judul, deskripsi, `canonical`, Open Graph, dan `robots` diatur per halaman lewat `utils/seo.js`.
- `index.html` memuat meta dasar, `theme-color`, dan data terstruktur JSON-LD `EducationalOrganization`.
- `robots.txt` mengizinkan halaman publik dan menolak `/admin`.
- `sitemap.xml` sudah ada, **tetapi masih memakai `https://DOMAIN-ANDA`** — harus diganti setelah domain resmi ditentukan.
- Keterbatasan: tanpa prerendering, mesin pencari harus menjalankan JavaScript untuk membaca isi halaman.

---

## 8. Menjalankan project

### 8.1 Persiapan

```bash
npm install
cp .env.example .env
# isi nilai Firebase + Cloudinary di .env
npm run dev
```

Buka `http://localhost:5173`. Panel admin ada di `/admin/login`.

Build produksi:

```bash
npm run build
npm run preview
```

### 8.2 Isi `.env`

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=tk-hbbr.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tk-hbbr
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
VITE_CLOUDINARY_CLOUD_NAME=nama-cloud-anda
VITE_CLOUDINARY_UPLOAD_PRESET=tk-habiburrohman
```

Tulis **tanpa tanda kutip**. Restart `npm run dev` setelah mengubah `.env`.

### 8.3 Setup Firebase (± 10 menit)

1. **Buat project** di [console.firebase.google.com](https://console.firebase.google.com).
2. **Daftarkan Web App** (ikon `</>`) lalu salin `firebaseConfig` ke `.env`.
3. **Authentication → Sign-in method → aktifkan Email/Password.** Jangan aktifkan registrasi publik; akun admin dibuat manual.
4. **Firestore Database → Create database → Production mode**, region `asia-southeast2` (Jakarta).
   > Menu **Storage** tidak dipakai. Lewati.
5. **Pasang rules** — pilih salah satu:
   ```bash
   npm run deploy:rules                       # disarankan
   ```
   atau tempel isi `firestore.rules` di Firestore → tab **Rules** → **Publish**.
6. **Jadikan akun sebagai admin:**
   - Buat akun di **Authentication → Users → Add user**.
   - Salin **UID** akun tersebut.
   - Buat koleksi `admins`, lalu dokumen dengan **Document ID = UID** tadi (jangan *Auto-ID*), isi satu field bebas (misal `email`).
   - Login di `/admin/login`.

   Alternatif lanjutan (custom claim):
   ```bash
   GOOGLE_APPLICATION_CREDENTIALS="/c/Users/NAMA/serviceAccount.json" \
   npm run set-admin -- admin@sekolah.com
   ```
   Simpan file service account **di luar folder project** dan jangan pernah di-commit.

### 8.4 Setup Cloudinary (± 5 menit)

1. Daftar di [cloudinary.com/users/register_free](https://cloudinary.com/users/register_free) (tanpa kartu kredit).
2. Catat **Cloud name** di Dashboard.
3. **Settings → Upload → Upload presets → Add upload preset**:
   - **Preset name:** `tk-habiburrohman`
   - **Signing Mode:** **Unsigned** (penting)
   - **Allowed formats:** `jpg,png,webp`, **Max file size:** `5000000`
4. Isi `VITE_CLOUDINARY_CLOUD_NAME` dan `VITE_CLOUDINARY_UPLOAD_PRESET` di `.env`, lalu restart dev server.
5. Tes: login → **Media Library** → **Unggah media**.

---

## 9. Model data Firestore

| Koleksi | Isi | Terbaca publik |
| --- | --- | --- |
| `siteSettings/main` | identitas, kontak, sosial, footer, SEO, logo, favicon | ya |
| `pages/about` | profil, sejarah, visi, misi, nilai | bila `published` |
| `admission/info` | persyaratan, jadwal, biaya, alur | bila `published` |
| `programs` | title, slug, description, imageUrl, sortOrder | bila `published` |
| `activities` | title, slug, description, date, thumbnailUrl, images[] | bila `published` |
| `facilities` | name, description, imageUrl, sortOrder | bila `published` |
| `gallery` | imageUrl, title, category, imageAlt, sortOrder | bila `published` |
| `announcements` | title, body, date | bila `published` |
| `faqs` | question, answer, sortOrder | bila `published` |
| `highlights` | title, description, icon, sortOrder | bila `published` |
| `media` | url, storagePath, name, size, contentType, caption, alt | tidak (admin) |
| `drafts` | collection, docId, data, updatedAt | tidak (admin) |

Field umum: `status`, `sortOrder`, `createdAt`, `updatedAt` (Firestore Timestamp). `media.storagePath` berisi `public_id` Cloudinary.

Catatan teknis: query publik memakai `where('status', '==', 'published')`. Filter ini wajib, karena Security Rules menilai setiap dokumen; query tanpa filter akan ditolak.

---

## 10. Deploy dan operasional

```bash
npm run build         # hasil ke dist/
npm run deploy        # build + unggah ke Firebase Hosting
npm run deploy:rules  # publikasikan firestore.rules
```

Konfigurasi hosting ada di `firebase.json`: setiap alamat diarahkan ke `index.html` (agar `/tentang-kami` bisa dibuka langsung), aset di-cache 1 tahun, HTML `no-cache`, dan lima header keamanan dipasang untuk semua alamat.

Setelah kode berubah dan sudah di-deploy, jalankan ulang pemindaian bila mengubah `firebase.json`:

```bash
nuclei -u https://tk-hbbr.web.app -tags tech,headers,misconfig,exposure,ssl \
  -etags fuzz,intrusive,dos,brute-force,default-login
```

Hasil terakhir: 12 temuan awal turun menjadi 5, semuanya level `info` (CSP, COEP/CORP, `X-Permitted-Cross-Domain-Policies`, dan SRI Google Fonts yang tidak mungkin dipasang).

---

## 11. Troubleshooting

| Masalah | Penyebab & solusi |
| --- | --- |
| `Missing or insufficient permissions` | Rules belum dipublikasikan ulang, atau akun belum terdaftar sebagai admin. |
| `Akun ini belum diberi akses admin` | Buat dokumen di koleksi `admins` dengan ID = UID akun, lalu login lagi. |
| Login berhasil tetapi kembali ke halaman login | Tanda admin belum ada, atau rules belum dipublikasikan ulang. |
| Konten tidak tampil di website | Dokumen masih draft. Buka editor → **Terbitkan**. |
| Foto tidak mau diunggah | Upload preset belum **Unsigned**, atau nama cloud/preset di `.env` salah. Restart dev server. |
| Unggahan gagal dengan pesan "belum diatur" | Variabel Cloudinary di `.env` masih kosong. |
| Foto hilang setelah media dihapus | Media masih dipakai konten. Unggah ulang atau perbaiki referensinya. |
| Halaman detail 404 setelah slug diganti | Alamat lama tidak berlaku. Pakai tautan dari editor. |
| Lupa password admin | Firebase Console → Authentication → Users → ⋮ → **Reset password**. |
| `npm install` gagal karena jaringan | Ulangi perintah dengan koneksi stabil. |
| Favicon tidak berubah | Browser menyimpan ikon lama. Buka tab baru atau `Ctrl + Shift + R`. |

---

## 12. Yang belum final

| Hal | Status |
| --- | --- |
| TypeScript | Belum dipakai; bisa ditambahkan bertahap |
| Prerendering / SSR | Belum; dibutuhkan bila SEO jadi prioritas |
| Library rich text | Belum; editor masih teks polos dengan pemisahan paragraf |
| Optimasi gambar Cloudinary (`f_auto`, `q_auto`, `srcset`) | Belum; penghematan terbesar berikutnya |
| `Content-Security-Policy` | Belum; perlu uji browser agar tidak merusak Cloudinary/Firebase |
| Domain resmi | Belum ditentukan; `sitemap.xml` masih `DOMAIN-ANDA` |
| Kontras `--muted` (#68776c) di atas krem | 4,33:1, sedikit di bawah 4,5:1; perlu digelapkan menjadi sekitar `#5c6a60` |
| Audit aksesibilitas menyeluruh | Belum; baru menerapkan praktik dasar |
| Uji Lighthouse | Belum dijalankan |
| Penghapusan file Cloudinary dari CMS | Tidak mungkin dari browser (butuh signature); lakukan di dashboard Cloudinary |
