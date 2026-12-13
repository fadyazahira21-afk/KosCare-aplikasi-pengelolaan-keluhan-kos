import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';
import { Keluhan, Profile, Status } from '../types';

const SELECT = '*, jadwal(*)';

// Nama Edge Function di Supabase (menu Edge Functions). Ubah jika namamu berbeda.
const NAMA_FUNGSI_TAMBAH_ANGGOTA = 'smart-service';

function norm(r: any): Keluhan {
  const j = Array.isArray(r.jadwal) ? r.jadwal[0] : r.jadwal;
  return { ...r, jadwal: j ?? null } as Keluhan;
}

// RLS otomatis memfilter: penghuni hanya miliknya, pemilik semuanya
export async function fetchKeluhan(): Promise<Keluhan[]> {
  const { data, error } = await supabase
    .from('keluhan').select(SELECT).order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(norm);
}

export async function fetchKeluhanById(id: number): Promise<Keluhan> {
  const { data, error } = await supabase.from('keluhan').select(SELECT).eq('id', id).single();
  if (error) throw error;
  return norm(data);
}

export async function uploadFoto(asset: ImagePicker.ImagePickerAsset, userId: string): Promise<string> {
  const mime = asset.mimeType ?? 'image/jpeg';
  const ext = mime.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
  const path = `${userId}/${Date.now()}.${ext}`;

  // Di HP, fetch(uri).arrayBuffer() bisa menghasilkan file KOSONG (0 byte).
  // Cara yang andal: kirim lewat FormData. Di web cukup memakai Blob.
  let body: any;
  if (Platform.OS === 'web') {
    body = await (await fetch(asset.uri)).blob();
  } else {
    const fd = new FormData();
    fd.append('file', { uri: asset.uri, name: `foto.${ext}`, type: mime } as any);
    body = fd;
  }

  const { error } = await supabase.storage.from('foto-keluhan').upload(path, body, { contentType: mime });
  if (error) throw error;
  return supabase.storage.from('foto-keluhan').getPublicUrl(path).data.publicUrl;
}

export async function buatKeluhan(i: {
  kategori: string; judul: string; kamar: string; deskripsi: string; foto_url: string | null;
}): Promise<Keluhan> {
  const { data, error } = await supabase.from('keluhan').insert(i).select(SELECT).single();
  if (error) throw error;
  return norm(data);
}

export async function updateStatus(id: number, status: Status, catatan: string) {
  const { error } = await supabase.from('keluhan')
    .update({ status, catatan_pemilik: catatan.trim() || null, updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) throw error;
}

export async function simpanJadwal(k: Keluhan, tanggal: string, mulai: string, selesai: string) {
  const { error } = await supabase.from('jadwal')
    .upsert({ keluhan_id: k.id, tanggal, mulai, selesai }, { onConflict: 'keluhan_id' });
  if (error) throw error;
  if (k.status === 'Menunggu') {
    const { error: e2 } = await supabase.from('keluhan')
      .update({ status: 'Diproses', updated_at: new Date().toISOString() }).eq('id', k.id);
    if (e2) throw e2;
  }
}

export async function fetchPenghuni(): Promise<Profile[]> {
  const { data, error } = await supabase
    .from('profiles').select('*').eq('role', 'penghuni')
    .order('kamar', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function tambahAnggota(i: {
  nama: string; email: string; password: string; kamar: string;
}): Promise<Profile> {
  const { data, error } = await supabase.functions.invoke(NAMA_FUNGSI_TAMBAH_ANGGOTA, { body: i });
  if (error) {
    // ambil pesan asli dari server jika ada
    let msg = error.message;
    try {
      const j = await (error as any).context?.json();
      if (j?.error) msg = j.error;
    } catch {}
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data.profile as Profile;
}

// Ganti kata sandi akun yang sedang masuk.
// Kata sandi lama diperiksa dulu, supaya orang yang meminjam HP tidak bisa mengubahnya.
export async function gantiPassword(email: string, lama: string, baru: string) {
  const { error: e1 } = await supabase.auth.signInWithPassword({ email, password: lama });
  if (e1) throw new Error('Kata sandi lama salah.');
  const { error } = await supabase.auth.updateUser({ password: baru });
  if (error) {
    throw new Error(/different/i.test(error.message)
      ? 'Kata sandi baru harus berbeda dari yang lama.'
      : error.message);
  }
}