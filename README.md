# KosCare

Aplikasi pengelolaan keluhan kos berbasis **React Native (Expo) + TypeScript + Supabase**. Penghuni melaporkan kerusakan atau masalah di kos, pemilik memantau, mengubah status, dan menjadwalkan perbaikan.

> Proyek Kelompok 2, mata kuliah Konsep dan Pengembangan Aplikasi Web dan Mobile.

## Demo Aplikasi

**Website KosCare:**  
https://koscare-aplikasi-pengelolaan-keluha-seven.vercel.app

Aplikasi dapat diakses melalui browser komputer maupun HP tanpa perlu menginstal Expo Go.

## Fitur

**Penghuni**

- Masuk dengan akun yang dibuat pemilik kos
- Buat laporan keluhan (kategori, judul, lokasi, deskripsi, foto opsional)
- Riwayat laporan dengan pencarian dan filter status
- Detail laporan: perkembangan, catatan pemilik, jadwal perbaikan, foto
- Lihat jadwal perbaikan
- Ganti kata sandi

**Pemilik kos**

- Beranda ringkasan: jumlah keluhan per status, keluhan yang perlu ditangani, jadwal terdekat
- Kelola keluhan: ubah status dan beri catatan untuk penghuni
- Atur jadwal perbaikan (status otomatis menjadi Diproses)
- **Kelola penghuni: tambah akun penghuni langsung dari aplikasi**, tanpa membuka dashboard Supabase
- Ganti kata sandi

**Umum**

- Keamanan data dengan Row Level Security: penghuni hanya melihat laporannya sendiri
- Tampilan modern dengan font Plus Jakarta Sans, pull-to-refresh, loading, empty state, dan toast
- Berjalan di Android, iOS, dan web

## Teknologi

| **Bagian** | **Teknologi** |
|---|---|
| Aplikasi | React Native, Expo, TypeScript |
| Navigasi | React Navigation (Stack dan Bottom Tab) |
| Backend | Supabase (Auth, PostgreSQL, Storage, Edge Functions) |
| Ikon dan font | @expo/vector-icons, Plus Jakarta Sans |
| Web Hosting | Vercel |

## Struktur proyek

```text
koscare/
├── App.tsx
├── theme.ts
├── app.json
├── vercel.json
├── netlify.toml
├── .env.example
├── lib/          supabase.ts, api.ts
├── types/        index.ts
├── utils/        format.ts, confirm.ts
├── hooks/        useFocusLoad.ts
├── context/      AuthContext.tsx
├── components/   ui, Screen, Toast, KeluhanCard, JadwalRow, FotoLaporan
├── screens/      Login, Beranda, FormKeluhan, Konfirmasi, Riwayat, Detail,
│                 Jadwal, Profil, KelolaKeluhan, KelolaPenghuni, ...
├── public/
│   └── _redirects
└── supabase/
    ├── schema.sql
    └── functions/tambah-anggota/index.ts
```

## Menjalankan di komputer sendiri

### 1. Prasyarat

- Node.js (versi LTS)
- Akun [Supabase](https://supabase.com/)
- Aplikasi Expo Go di HP (opsional, bisa juga lewat browser)

### 2. Unduh dan pasang

```bash
git clone https://github.com/fadyazahira21-afk/KosCare-aplikasi-pengelolaan-keluhan-kos.git
cd KosCare-aplikasi-pengelolaan-keluhan-kos
npm install
```

### 3. Siapkan Supabase

1. Buat project baru di Supabase (region Singapore).
2. Buka **SQL Editor**, tempel seluruh isi [`supabase/schema.sql`](https://github.com/fadyazahira21-afk/KosCare-aplikasi-pengelolaan-keluhan-kos/blob/main/supabase/schema.sql), lalu klik **Run**.
3. Deploy Edge Function untuk fitur tambah penghuni:
   - Buka **Edge Functions → Deploy a new function → Via Editor**.
   - Beri nama fungsi, tempel isi [`supabase/functions/tambah-anggota/index.ts`](https://github.com/fadyazahira21-afk/KosCare-aplikasi-pengelolaan-keluhan-kos/blob/main/supabase/functions/tambah-anggota/index.ts).
   - Atur Verify JWT sesuai konfigurasi autentikasi fungsi, kemudian Deploy.
   - Pastikan nama fungsi sama dengan konstanta `NAMA_FUNGSI_TAMBAH_ANGGOTA` di `lib/api.ts`.
4. Buat akun pemilik kos pertama:
   - **Authentication → Users → Add user → Create new user** (centang **Auto Confirm User**).
   - Hubungkan ke profil lewat SQL Editor (ganti email dan nama):

```sql
insert into public.profiles (id, nama, role, kos, kamar, email)
select id, 'Pemilik Kos', 'pemilik', 'Kos Melati', null, email
from auth.users where email = 'pemilik@email.com';
```

Akun penghuni selanjutnya dibuat dari dalam aplikasi lewat tab **Penghuni**.

> **Catatan nama fungsi:** nama yang kamu isi di dashboard Supabase bebas, tetapi harus sama persis dengan konstanta `NAMA_FUNGSI_TAMBAH_ANGGOTA` di bagian atas `lib/api.ts`.

### 4. Variabel lingkungan

Salin `.env.example` menjadi `.env.local`, lalu isi dari **Project Settings → API Keys**:

```env
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```

Jangan pernah mengunggah `.env.local` atau `service_role` key ke GitHub.

### 5. Jalankan

```bash
npx expo start -c
```

Tekan `w` untuk membuka di browser, atau pindai kode QR dengan Expo Go.

## Deployment ke Vercel

KosCare telah di-deploy ke Vercel sehingga dapat diakses melalui browser komputer maupun HP.

**Alamat Production:**

https://koscare-aplikasi-pengelolaan-keluha-seven.vercel.app

### 1. Persiapan konfigurasi web

Pada `app.json`, konfigurasi web menggunakan Metro bundler dan output single:

```json
"web": {
  "bundler": "metro",
  "output": "single",
  "favicon": "./assets/favicon.png"
}
```

File `vercel.json` berada di folder utama project dan berisi konfigurasi:

```json
{
  "buildCommand": "npx expo export -p web",
  "outputDirectory": "dist",
  "framework": null,
  "cleanUrls": true,
  "rewrites": [
    {
      "source": "/:path*",
      "destination": "/"
    }
  ]
}
```

### 2. Build aplikasi web

Jalankan perintah berikut dari folder utama project:

```bash
npx expo export --platform web
```

Hasil build akan tersimpan di folder `dist`.

Pastikan file `dist/index.html` berhasil dibuat.

### 3. Hubungkan GitHub dengan Vercel

1. Buka [Vercel](https://vercel.com/).
2. Login menggunakan akun GitHub.
3. Pilih **Add New → Project**.
4. Import repository KosCare.
5. Atur konfigurasi project:
   - Project Name: `koscare-aplikasi-pengelolaan-keluhan-kos`
   - Framework Preset: `Other`
   - Root Directory: `./`
   - Build Command: `npx expo export -p web`
   - Output Directory: `dist`
   - Install Command: biarkan pengaturan bawaan.

### 4. Tambahkan Environment Variables

Pada bagian Environment Variables di Vercel, tambahkan dua variabel berikut:

| Key | Value |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase Publishable Key |

Pilih environment **Production, Preview, dan Development**.

Jangan memasukkan `service_role` key ke Environment Variables aplikasi web.

### 5. Deploy aplikasi

Klik **Deploy** dan tunggu sampai proses build selesai.

Jika deployment berhasil, status akan menjadi **Ready** dan Vercel akan menyediakan alamat website yang dapat diakses.

### 6. Update aplikasi

Setiap perubahan kode yang ingin diterbitkan dapat diunggah ke GitHub melalui:

```bash
git add .
git commit -m "Deskripsi perubahan"
git push
```

Jika perubahan dikirim ke branch `main`, Vercel akan menjalankan build dan memperbarui Production Deployment secara otomatis.

> **Catatan:** Project juga telah disiapkan dengan `netlify.toml` dan `public/_redirects` sebagai konfigurasi alternatif untuk Netlify. Deployment yang sudah berhasil dilakukan saat ini adalah melalui Vercel.

## Cara memakai

1. Masuk sebagai **Pemilik kos** → tab **Penghuni** → **Tambah penghuni**.
2. Bagikan email dan kata sandi awal ke penghuni lewat tombol **Bagikan data masuk**.
3. Penghuni masuk lewat tombol **Penghuni**, lalu menggantinya di Profil → **Ganti kata sandi**.
4. Penghuni membuat laporan, pemilik mengubah status dan mengatur jadwal.

## Membuat file APK (opsional)

Untuk dibagikan tanpa Expo Go, aplikasi bisa dibuild dengan EAS:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build -p android --profile preview
```

Hasilnya berupa tautan unduhan file `.apk`. Variabel `EXPO_PUBLIC_...` perlu didaftarkan di [expo.dev](https://expo.dev/) pada bagian **Environment variables** agar ikut masuk ke build.

## Troubleshooting

| **Gejala** | **Solusi** |
|---|---|
| Variabel lingkungan tidak terbaca | Jalankan ulang dengan `npx expo start -c` |
| Failed to send a request to the Edge Function | Pastikan fungsi sudah di-deploy dan namanya sama dengan di `lib/api.ts` |
| Error 401 saat tambah penghuni | Periksa token autentikasi, konfigurasi Verify JWT, dan validasi autentikasi di Edge Function |
| Foto tidak tampil | Pastikan bucket `foto-keluhan` dan kebijakan akses Storage sudah sesuai |
| Daftar penghuni kosong | Pastikan `schema.sql` sudah dijalankan seluruhnya |
| Website Vercel menampilkan 404 | Pastikan `web.output` bernilai `single`, build berhasil, dan Output Directory adalah `dist` |
| Data Supabase tidak muncul di Vercel | Periksa Environment Variables dan lakukan Redeploy setelah perubahan |
| Build Vercel gagal | Periksa Build Logs dan pastikan dependensi project terpasang dengan benar |

## Keamanan

- Aplikasi hanya memakai **publishable key**. Pembuatan akun penghuni dilakukan di Edge Function yang memeriksa bahwa pemanggilnya adalah pemilik kos.
- `service_role` key hanya ada di server Supabase, tidak pernah di kode aplikasi.
- Semua tabel dilindungi Row Level Security.

## Pengembangan lanjutan

- Reset kata sandi penghuni oleh pemilik
- Nonaktifkan atau hapus penghuni
- Notifikasi push saat status laporan berubah
- Penilaian kepuasan setelah laporan selesai
- Dark mode

## Lisensi

Dirilis dengan lisensi MIT, lihat berkas [LICENSE](https://github.com/fadyazahira21-afk/KosCare-aplikasi-pengelolaan-keluhan-kos/blob/main/LICENSE).

## Tim

Kelompok 2, Konsep dan Pengembangan Aplikasi Web dan Mobile.
