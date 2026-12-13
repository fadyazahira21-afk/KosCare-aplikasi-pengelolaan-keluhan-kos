-- ============================================================
-- KosCare: skema lengkap database Supabase
-- Jalankan SELURUHNYA sekali di SQL Editor pada project baru.
-- ============================================================

-- TABEL
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama text not null,
  role text not null check (role in ('penghuni','pemilik')),
  kos text not null default 'Kos Melati',
  kamar text
);

create table public.keluhan (
  id bigint generated always as identity primary key,
  kode text unique,
  user_id uuid not null default auth.uid() references public.profiles(id),
  kategori text not null,
  judul text not null,
  kamar text not null,
  deskripsi text not null,
  foto_url text,
  status text not null default 'Menunggu' check (status in ('Menunggu','Diproses','Selesai')),
  catatan_pemilik text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.jadwal (
  id bigint generated always as identity primary key,
  keluhan_id bigint not null unique references public.keluhan(id) on delete cascade,
  tanggal date not null,
  mulai time not null,
  selesai time not null
);

-- KODE OTOMATIS: KC-001, KC-002, ...
create function public.set_kode() returns trigger language plpgsql as $$
begin
  new.kode := 'KC-' || lpad(new.id::text, 3, '0');
  return new;
end $$;
create trigger trg_set_kode before insert on public.keluhan
  for each row execute function public.set_kode();

-- PENGECEK PERAN (security definer agar tidak rekursif dengan RLS)
create function public.is_pemilik() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'pemilik')
$$;

-- ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.keluhan enable row level security;
alter table public.jadwal enable row level security;

create policy "profil sendiri" on public.profiles for select to authenticated using (id = auth.uid());

create policy "keluhan baca" on public.keluhan for select to authenticated
  using (user_id = auth.uid() or public.is_pemilik());
create policy "keluhan tambah" on public.keluhan for insert to authenticated
  with check (user_id = auth.uid());
create policy "keluhan ubah" on public.keluhan for update to authenticated
  using (public.is_pemilik()) with check (public.is_pemilik());

create policy "jadwal baca" on public.jadwal for select to authenticated
  using (public.is_pemilik() or exists (
    select 1 from public.keluhan k where k.id = keluhan_id and k.user_id = auth.uid()));
create policy "jadwal tambah" on public.jadwal for insert to authenticated with check (public.is_pemilik());
create policy "jadwal ubah" on public.jadwal for update to authenticated
  using (public.is_pemilik()) with check (public.is_pemilik());

grant select on public.profiles to authenticated;
grant select, insert, update on public.keluhan, public.jadwal to authenticated;

-- STORAGE UNTUK FOTO
insert into storage.buckets (id, name, public) values ('foto-keluhan', 'foto-keluhan', true)
  on conflict (id) do nothing;
create policy "upload foto" on storage.objects for insert to authenticated
  with check (bucket_id = 'foto-keluhan');

-- ============================================================
-- TAMBAHAN: fitur tambah penghuni dari aplikasi
-- ============================================================

-- 1. Simpan email di profil agar bisa ditampilkan di daftar penghuni
alter table public.profiles add column if not exists email text;

-- isi email untuk akun yang sudah ada
update public.profiles p set email = u.email
from auth.users u where u.id = p.id and p.email is null;

-- 2. Pemilik boleh melihat semua profil (untuk daftar penghuni)
--    Policy "profil sendiri" yang lama tetap dipakai penghuni.
create policy "pemilik lihat semua profil" on public.profiles
  for select to authenticated using (public.is_pemilik());


-- ============================================================
-- TAMBAHAN: perbaikan foto (bucket publik + izin baca)
-- ============================================================

-- 1. Pastikan bucket foto bersifat PUBLIK.
--    (Jika bucket dulu dibuat manual sebagai private, kode lama "on conflict do nothing"
--     membiarkannya private, sehingga link foto tidak bisa dibuka.)
insert into storage.buckets (id, name, public) values ('foto-keluhan', 'foto-keluhan', true)
on conflict (id) do update set public = true;

-- 2. Izin baca file di bucket tersebut
drop policy if exists "baca foto keluhan" on storage.objects;
create policy "baca foto keluhan" on storage.objects
  for select using (bucket_id = 'foto-keluhan');

-- 3. (Opsional, untuk memeriksa) lihat link foto yang tersimpan di laporan
-- select kode, foto_url from public.keluhan where foto_url is not null order by id desc;