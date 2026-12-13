import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { useToast } from '../components/Toast';
import { Button, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { buatKeluhan, uploadFoto } from '../lib/api';
import { C, F, KAT_ICON, T, card } from '../theme';
import { KATEGORI } from '../types';

const LABEL: Record<string, string> = { 'Fasilitas Lainnya': 'Lainnya' };

export default function FormKeluhan({ navigation }: { navigation: any }) {
  const { profile } = useAuth();
  const toast = useToast();
  const [kategori, setKategori] = useState('');
  const [judul, setJudul] = useState('');
  const [lokasi, setLokasi] = useState(`Kamar ${profile?.kamar ?? ''}`.trim());
  const [deskripsi, setDeskripsi] = useState('');
  const [foto, setFoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [busy, setBusy] = useState(false);

  const pilihFoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (r.canceled) return;
    const a = r.assets[0];
    if (a.fileSize && a.fileSize > 5 * 1024 * 1024) { toast('Ukuran foto maksimal 5 MB.', 'error'); return; }
    setFoto(a);
  };

  const kirim = async () => {
    if (!kategori || !judul.trim() || !lokasi.trim() || !deskripsi.trim()) {
      toast('Lengkapi jenis masalah, judul, lokasi, dan deskripsi.', 'error');
      return;
    }
    setBusy(true);
    try {
      const url = foto && profile ? await uploadFoto(foto, profile.id) : null;
      const k = await buatKeluhan({ kategori, judul: judul.trim(), kamar: lokasi.trim(), deskripsi: deskripsi.trim(), foto_url: url });
      navigation.replace('Konfirmasi', { keluhan: k });
    } catch (e: any) {
      toast(e?.message ?? 'Gagal mengirim laporan.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const hero = (
    <View>
      <Text style={s.hT}>Ceritakan kendalanya</Text>
      <Text style={s.hS}>Makin jelas laporanmu, makin cepat ditangani.</Text>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen hero={hero} inset={false}>
        <View style={card}>
          <Text style={[T.h3, { marginBottom: 14 }]}>Jenis masalah</Text>
          <View style={s.grid}>
            {KATEGORI.map((k) => {
              const on = kategori === k;
              return (
                <Pressable key={k} onPress={() => setKategori(k)} style={[s.tile, on && s.tileOn]}>
                  <Ionicons name={KAT_ICON[k]} size={24} color={on ? '#fff' : C.brandDark} />
                  <Text style={[s.tileT, on && { color: '#fff' }]} numberOfLines={1}>{LABEL[k] ?? k}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={[card, { marginTop: 14 }]}>
          <Text style={[T.h3, { marginBottom: 14 }]}>Rincian</Text>
          <Field label="Judul keluhan" icon="create-outline" placeholder="Contoh: Lampu kamar mati" value={judul} onChangeText={setJudul} />
          <Field label="Lokasi" icon="location-outline" placeholder="Contoh: Kamar A-03" value={lokasi} onChangeText={setLokasi} />
          <Field label="Deskripsi" icon="document-text-outline" placeholder="Jelaskan kerusakan dan sejak kapan terjadi" multiline value={deskripsi} onChangeText={setDeskripsi} />
        </View>

        <View style={[card, { marginTop: 14 }]}>
          <Text style={[T.h3, { marginBottom: 12 }]}>Foto (opsional)</Text>
          {foto ? (
            <View style={s.preview}>
              <Image source={{ uri: foto.uri }} style={s.img} />
              <Pressable onPress={() => setFoto(null)} style={s.remove}><Ionicons name="close" size={16} color="#fff" /></Pressable>
            </View>
          ) : (
            <Pressable onPress={pilihFoto} style={s.photo}>
              <View style={s.photoIcon}><Ionicons name="camera" size={22} color={C.brandDark} /></View>
              <View style={{ flex: 1 }}>
                <Text style={T.h3}>Tambah foto</Text>
                <Text style={T.small}>JPG atau PNG, maksimal 5 MB</Text>
              </View>
              <Ionicons name="add-circle" size={24} color={C.brand} />
            </Pressable>
          )}
        </View>

        <Button title="Kirim laporan" icon="paper-plane" onPress={kirim} loading={busy} style={{ marginTop: 20 }} />
      </Screen>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  hT: { fontFamily: F.xbold, fontSize: 24, letterSpacing: -0.5, color: '#fff' },
  hS: { fontFamily: F.reg, fontSize: 13.5, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 },
  tile: { width: '31.5%', alignItems: 'center', gap: 8, paddingVertical: 16, borderRadius: 16, backgroundColor: '#F3F7F6', borderWidth: 1.5, borderColor: 'transparent' },
  tileOn: { backgroundColor: C.deep },
  tileT: { fontFamily: F.bold, fontSize: 12, color: C.body },
  photo: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#BFD6D1', borderRadius: 16, padding: 14, backgroundColor: '#F8FBFA' },
  photoIcon: { width: 44, height: 44, borderRadius: 15, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  preview: { borderRadius: 16, overflow: 'hidden' },
  img: { width: '100%', height: 200 },
  remove: { position: 'absolute', top: 10, right: 10, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,.6)', alignItems: 'center', justifyContent: 'center' },
});
