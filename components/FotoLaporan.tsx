import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../lib/supabase';
import { C, F, T } from '../theme';

const BUCKET = 'foto-keluhan';

// Ambil path file dari link publik: .../object/public/foto-keluhan/<path>
const ambilPath = (uri: string) => {
  const m = uri.match(/\/foto-keluhan\/(.+?)(\?|$)/);
  return m ? decodeURIComponent(m[1]) : null;
};

// Foto pada detail laporan.
// 1) Coba link publik. 2) Jika gagal, coba link bertanda tangan (signed URL),
// yang tetap bekerja walau bucket private. 3) Jika tetap gagal, tampilkan alasannya.
export default function FotoLaporan({ uri }: { uri: string }) {
  const [src, setSrc] = useState(uri);
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');
  const [coba, setCoba] = useState(false);     // sudah mencoba signed URL?
  const [alasan, setAlasan] = useState('');
  const [penuh, setPenuh] = useState(false);

  const gagal = async () => {
    console.warn('Foto gagal dimuat:', src);
    if (!coba) {
      setCoba(true);
      const path = ambilPath(uri);
      if (path) {
        const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, 3600);
        if (data?.signedUrl) { setSrc(data.signedUrl); return; } // status tetap loading
        setAlasan(error?.message ?? 'Link foto tidak dapat dibuat.');
      } else {
        setAlasan('Format link foto tidak dikenali.');
      }
    } else if (!alasan) {
      setAlasan('File ditemukan tetapi gambarnya tidak bisa dibaca (kemungkinan kosong atau rusak).');
    }
    setStatus('error');
  };

  const ulangi = () => {
    setSrc(uri); setCoba(false); setAlasan(''); setStatus('loading');
  };

  return (
    <View style={s.wrap}>
      {status !== 'error' && (
        <Pressable onPress={() => status === 'ok' && setPenuh(true)}>
          <Image source={{ uri: src }} style={s.foto} resizeMode="cover"
            onLoad={() => setStatus('ok')} onError={gagal} />
        </Pressable>
      )}

      {status === 'loading' && (
        <View style={[s.foto, s.overlay]}><ActivityIndicator color={C.brand} /></View>
      )}

      {status === 'error' && (
        <View style={[s.foto, s.err]}>
          <Ionicons name="image-outline" size={28} color={C.muted} />
          <Text style={[T.body, { marginTop: 6 }]}>Foto tidak dapat dimuat</Text>
          {alasan ? <Text style={[T.small, { marginTop: 4, textAlign: 'center', paddingHorizontal: 16 }]}>{alasan}</Text> : null}
          <Pressable onPress={ulangi} style={s.retry}>
            <Ionicons name="refresh" size={14} color={C.brandDark} />
            <Text style={s.retryT}>Coba lagi</Text>
          </Pressable>
        </View>
      )}

      <Modal visible={penuh} transparent animationType="fade" onRequestClose={() => setPenuh(false)}>
        <Pressable style={s.full} onPress={() => setPenuh(false)}>
          <Image source={{ uri: src }} style={{ width: '100%', height: '80%' }} resizeMode="contain" />
          <View style={s.close}><Ionicons name="close" size={22} color="#fff" /></View>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { marginTop: 14 },
  foto: { width: '100%', height: 200, borderRadius: 16, backgroundColor: C.line },
  overlay: { position: 'absolute', top: 0, left: 0, alignItems: 'center', justifyContent: 'center' },
  err: { alignItems: 'center', justifyContent: 'center' },
  retry: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingVertical: 7, paddingHorizontal: 14, borderRadius: 20, backgroundColor: C.mint },
  retryT: { fontFamily: F.bold, fontSize: 12.5, color: C.brandDark },
  full: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', alignItems: 'center', justifyContent: 'center' },
  close: { position: 'absolute', top: 50, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
});