/// @ts-nocheckgit add .
// Edge Function: pemilik menambah penghuni baru dari aplikasi.
// Pembuatan akun butuh service_role key, yang TIDAK boleh ada di aplikasi.
// Karena itu pekerjaannya dilakukan di sini (server), dan aplikasi hanya memanggilnya.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Metode tidak didukung.' }, 405);

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return json({ error: 'Kamu belum masuk.' }, 401);

    const url = Deno.env.get('SUPABASE_URL')!;
    const anon = Deno.env.get('SUPABASE_ANON_KEY')!;
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // 1. Siapa yang memanggil?
    const caller = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: u } = await caller.auth.getUser();
    if (!u?.user) return json({ error: 'Sesi tidak valid. Silakan masuk ulang.' }, 401);

    // 2. Harus pemilik kos
    const admin = createClient(url, service);
    const { data: me } = await admin.from('profiles').select('role, kos').eq('id', u.user.id).maybeSingle();
    if (!me || me.role !== 'pemilik') return json({ error: 'Hanya pemilik kos yang bisa menambah anggota.' }, 403);

    // 3. Validasi isian
    const b = await req.json().catch(() => ({}));
    const nama = String(b.nama ?? '').trim();
    const email = String(b.email ?? '').trim().toLowerCase();
    const password = String(b.password ?? '');
    const kamar = String(b.kamar ?? '').trim();

    if (nama.length < 2) return json({ error: 'Nama minimal 2 karakter.' }, 400);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Format email tidak valid.' }, 400);
    if (password.length < 6) return json({ error: 'Kata sandi minimal 6 karakter.' }, 400);
    if (!kamar) return json({ error: 'Nomor kamar wajib diisi.' }, 400);

    // 4. Buat akun (langsung terkonfirmasi, tanpa email verifikasi)
    const { data: created, error: e1 } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
    });
    if (e1 || !created.user) {
      const dup = /already|registered|exists/i.test(e1?.message ?? '');
      return json({ error: dup ? 'Email ini sudah terdaftar.' : (e1?.message ?? 'Gagal membuat akun.') }, dup ? 409 : 400);
    }

    // 5. Buat profil (kos mengikuti kos si pemilik)
    const profil = { id: created.user.id, nama, role: 'penghuni', kos: me.kos, kamar, email };
    const { error: e2 } = await admin.from('profiles').insert(profil);
    if (e2) {
      await admin.auth.admin.deleteUser(created.user.id); // batalkan agar tidak ada akun yatim
      return json({ error: 'Gagal menyimpan profil: ' + e2.message }, 500);
    }

    return json({ profile: profil });
  } catch (e) {
    return json({ error: (e as Error).message ?? 'Terjadi kesalahan.' }, 500);
  }
});
