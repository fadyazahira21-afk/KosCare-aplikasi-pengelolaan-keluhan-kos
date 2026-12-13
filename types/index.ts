export type Status = 'Menunggu' | 'Diproses' | 'Selesai';
export type Role = 'penghuni' | 'pemilik';
 
export const KATEGORI = ['Air', 'Wi-Fi', 'Kebocoran', 'Listrik', 'Kebersihan', 'Fasilitas Lainnya'];
export const STATUS_LIST: Status[] = ['Menunggu', 'Diproses', 'Selesai'];
 
export interface Profile {
  id: string; nama: string; role: Role; kos: string; kamar: string | null;
  email?: string | null;
}
 
export interface Jadwal {
  id: number; keluhan_id: number;
  tanggal: string; // 'YYYY-MM-DD'
  mulai: string;   // 'HH:MM:SS'
  selesai: string;
}
 
export interface Keluhan {
  id: number; kode: string; user_id: string;
  kategori: string; judul: string; kamar: string; deskripsi: string;
  foto_url: string | null; status: Status; catatan_pemilik: string | null;
  created_at: string; updated_at: string;
  jadwal: Jadwal | null;
}
