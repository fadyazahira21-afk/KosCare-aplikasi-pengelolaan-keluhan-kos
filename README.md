# KosCare

Aplikasi pengelolaan keluhan kos berbasis **React Native (Expo) + TypeScript + Supabase**.
Penghuni melaporkan kerusakan atau masalah di kos, pemilik memantau, mengubah status, dan menjadwalkan perbaikan.

> Proyek Kelompok 2, mata kuliah Konsep dan Pengembangan Aplikasi Web dan Mobile.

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

## Tangkapan layar

<!-- Hapus tanda komentar ini setelah gambar ditaruh di docs/screenshots/
| Masuk | Beranda Penghuni | Buat Laporan |
| --- | --- | --- |
| ![Masuk](docs/screenshots/login.png) | ![Beranda](docs/screenshots/beranda.png) | ![Form](docs/screenshots/form.png) |

| Detail Laporan | Kelola Keluhan | Kelola Penghuni |
| --- | --- | --- |
| ![Detail](docs/screenshots/detail.png) | ![Kelola](docs/screenshots/kelola.png) | ![Penghuni](docs/screenshots/penghuni.png) |
-->

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Aplikasi | React Native, Expo, TypeScript |
| Navigasi | React Navigation (Stack dan Bottom Tab) |
| Backend | Supabase (Auth, PostgreSQL, Storage, Edge Functions) |
| Ikon dan font | @expo/vector-icons, Plus Jakarta Sans |

## Struktur proyek

```
koscare/
├── App.tsx
├── theme.ts
├── .env.example
├── lib/          supabase.ts, api.ts
├── types/        index.ts
├── utils/        format.ts, confirm.ts
├── hooks/        useFocusLoad.ts
├── context/      AuthContext.tsx
├── components/   ui, Screen, Toast, KeluhanCard, JadwalRow, FotoLaporan
├── screens/      Login, Beranda, FormKeluhan, Konfirmasi, Riwayat, Detail,
│                 Jadwal, Profil, KelolaKeluhan, KelolaPenghuni, ...
└── supabase/
    ├── schema.sql
    └── functions/tambah-anggota/index.ts
```

## Menjalankan di komputer sendiri

### 1. Prasyarat
- Node.js (versi LTS)
- Akun [Supabase](https://supabase.com)
- Aplikasi Expo Go di HP (opsional, bisa juga lewat browser)

### 2. Unduh dan pasang
```bash
git clone https://github.com/fadyazahira21-afk/KosCare-aplikasi-pengelolaan-keluhan-kos.git
cd KosCare-aplikasi-pengelolaan-keluhan-kos
npm install
```

### 3. Siapkan Supabase
1. Buat project baru di Supabase (region Singapore).
2. Buka **SQL Editor**, tempel seluruh isi [`supabase/schema.sql`](supabase/schema.sql), lalu klik **Run**.
3. Deploy Edge Function untuk fitur tambah penghuni:
   - Buka **Edge Functions → Deploy a new function → Via Editor**
   - Beri nama fungsi, tempel isi [`supabase/functions/tambah-anggota/index.ts`](supabase/functions/tambah-anggota/index.ts)
   - **Matikan toggle Verify JWT**, lalu Deploy
   - Pastikan nama fungsi sama dengan konstanta `NAMA_FUNGSI_TAMBAH_ANGGOTA` di `lib/api.ts`
4. Buat akun pemilik kos pertama:
   - **Authentication → Users → Add user → Create new user** (centang **Auto Confirm User**)
   - Hubungkan ke profil lewat SQL Editor (ganti email dan nama):
   ```sql
   insert into public.profiles (id, nama, role, kos, kamar, email)
   select id, 'Pemilik Kos', 'pemilik', 'Kos Melati', null, email
   from auth.users where email = 'pemilik@email.com';
   ```
   Akun penghuni selanjutnya dibuat dari dalam aplikasi lewat tab **Penghuni**.

> **Catatan nama fungsi:** nama yang kamu isi di dashboard Supabase bebas, tetapi harus sama persis dengan
> konstanta `NAMA_FUNGSI_TAMBAH_ANGGOTA` di bagian atas `lib/api.ts`.


### 4. Variabel lingkungan
Salin `.env.example` menjadi `.env.local`, lalu isi dari **Project Settings → API Keys**:
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxxxxxxx
```
Jangan pernah mengunggah `.env.local` atau `service_role` key ke GitHub.

### 5. Jalankan
```bash
npx expo start -c
```
Tekan `w` untuk membuka di browser, atau pindai kode QR dengan Expo Go.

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
Hasilnya berupa tautan unduhan file `.apk`. Variabel `EXPO_PUBLIC_...` perlu didaftarkan di
[expo.dev](https://expo.dev) pada bagian **Environment variables** agar ikut masuk ke build.

## Troubleshooting

| Gejala | Solusi |
| --- | --- |
| Variabel lingkungan tidak terbaca | Jalankan ulang dengan `npx expo start -c` |
| Failed to send a request to the Edge Function | Pastikan fungsi sudah di-deploy dan namanya sama dengan di `lib/api.ts` |
| Error 401 saat tambah penghuni | Matikan **Verify JWT** pada pengaturan Edge Function |
| Foto tidak tampil | Pastikan bucket `foto-keluhan` publik (sudah diatur di `schema.sql`) |
| Daftar penghuni kosong | Pastikan `schema.sql` sudah dijalankan seluruhnya |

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

Dirilis dengan lisensi MIT, lihat berkas [LICENSE](LICENSE).

## Tim

Kelompok 2, Konsep dan Pengembangan Aplikasi Web dan Mobile.