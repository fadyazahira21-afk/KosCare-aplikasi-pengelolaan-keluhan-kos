import { Keluhan } from '../types';

const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BLN_P = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const p2 = (n: number) => String(n).padStart(2, '0');
const parseTgl = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

export const ymd = (d: Date) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const hariIni = () => ymd(new Date());
export const tambahHari = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };

export const jam = (iso: string) => { const d = new Date(iso); return `${p2(d.getHours())}.${p2(d.getMinutes())}`; };
export const tglPendek = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${BLN_P[d.getMonth()]} ${d.getFullYear()}`; };
export const waktuLapor = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()} pukul ${jam(iso)}`; };
export const tglJam = (iso: string) => `${tglPendek(iso)} · ${jam(iso)}`;

export const hariTanggal = (s: string) => { const d = parseTgl(s); return `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`; };
export const jamTampil = (t: string) => t.slice(0, 5).replace(':', '.');
export const jamKeDb = (t: string): string | null => {
  const m = /^([01]?\d|2[0-3])[.:]([0-5]\d)$/.exec(t.trim());
  return m ? `${p2(+m[1])}:${m[2]}` : null;
};
export const tglValid = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && ymd(parseTgl(s)) === s;

export const sudahLebihSehari = (iso: string) => Date.now() - new Date(iso).getTime() > 864e5;
export const kamarPendek = (k: string) => k.replace(/^kamar\s*/i, '');
export const inisial = (nama: string) => nama.split(' ').slice(0, 2).map((x) => x[0]?.toUpperCase() ?? '').join('');

// Jadwal yang akan datang (belum selesai), urut waktu
export const jadwalMendatang = (list: Keluhan[]) =>
  list
    .filter((k) => k.jadwal && k.status !== 'Selesai' && k.jadwal.tanggal >= hariIni())
    .sort((a, b) => (a.jadwal!.tanggal + a.jadwal!.mulai).localeCompare(b.jadwal!.tanggal + b.jadwal!.mulai));

// Kelompokkan per tanggal: [['2026-12-20', [..]], ...]
export function kelompokJadwal(list: Keluhan[]): [string, Keluhan[]][] {
  const out: [string, Keluhan[]][] = [];
  list.forEach((k) => {
    const last = out[out.length - 1];
    if (last && last[0] === k.jadwal!.tanggal) last[1].push(k);
    else out.push([k.jadwal!.tanggal, [k]]);
  });
  return out;
}
