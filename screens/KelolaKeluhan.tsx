import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import KeluhanCard from '../components/KeluhanCard';
import { useToast } from '../components/Toast';
import { Button, Chip, Empty, ErrorBox, Field, IconBadge, Loading, Segmented } from '../components/ui';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan, updateStatus } from '../lib/api';
import { C, F, KAT_ICON, STATUS, T } from '../theme';
import { KATEGORI, Keluhan, STATUS_LIST, Status } from '../types';
import { kamarPendek } from '../utils/format';

export default function KelolaKeluhan({ navigation }: { navigation: any }) {
  const toast = useToast();
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);
  const [fStatus, setFStatus] = useState<'Semua' | Status>('Semua');
  const [fKat, setFKat] = useState('Semua');
  const [sel, setSel] = useState<Keluhan | null>(null);
  const [status, setStatus] = useState<Status>('Menunggu');
  const [catatan, setCatatan] = useState('');
  const [busy, setBusy] = useState(false);

  const list = data.filter((k) => (fStatus === 'Semua' || k.status === fStatus) && (fKat === 'Semua' || k.kategori === fKat));

  const buka = (k: Keluhan) => { setSel(k); setStatus(k.status); setCatatan(k.catatan_pemilik ?? ''); };

  const perbarui = async () => {
    if (!sel) return;
    setBusy(true);
    try {
      await updateStatus(sel.id, status, catatan);
      setSel(null);
      toast('Status berhasil diperbarui.');
      reload();
    } catch (e: any) {
      toast(e?.message ?? 'Gagal memperbarui status.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const aturJadwal = () => {
    if (!sel) return;
    const id = sel.id;
    setSel(null);
    navigation.navigate('Jadwal', { keluhanId: id });
  };

  const hero = (
    <View>
      <Text style={s.h}>Kelola keluhan</Text>
      <Text style={s.sub}>{list.length} keluhan, ketuk untuk mengubah status</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 16 }}>
        {(['Semua', ...STATUS_LIST] as ('Semua' | Status)[]).map((x) => <Chip key={x} label={x} active={fStatus === x} onDark onPress={() => setFStatus(x)} />)}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 10 }}>
        {['Semua', ...KATEGORI].map((x) => <Chip key={x} label={x} active={fKat === x} onDark onPress={() => setFKat(x)} />)}
      </ScrollView>
    </View>
  );

  return (
    <>
      <Screen hero={hero} refreshing={refreshing} onRefresh={reload}>
        {error && <ErrorBox message={error} onRetry={reload} />}
        {loading ? <Loading /> : list.length === 0 ? (
          <Empty icon="search" title="Tidak ada keluhan" sub="Ubah filter untuk melihat keluhan lain." />
        ) : list.map((k) => <KeluhanCard key={k.id} k={k} owner onPress={() => buka(k)} />)}
      </Screen>

      <Modal visible={!!sel} transparent animationType="slide" onRequestClose={() => setSel(null)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={() => setSel(null)} />
          {sel && (
            <View style={s.sheet}>
              <View style={s.handle} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <IconBadge icon={KAT_ICON[sel.kategori] ?? 'construct'} color={STATUS[sel.status].fg} bg={STATUS[sel.status].bg} />
                <View style={{ flex: 1 }}>
                  <Text style={T.small}>{sel.kode}  •  {kamarPendek(sel.kamar)}</Text>
                  <Text style={T.h3} numberOfLines={1}>{sel.judul}</Text>
                </View>
                <Pressable hitSlop={10} onPress={() => { const id = sel.id; setSel(null); navigation.navigate('Detail', { id }); }}>
                  <Text style={s.link}>Detail</Text>
                </Pressable>
              </View>

              <Text style={[T.label, { marginTop: 20, marginBottom: 8 }]}>Status laporan</Text>
              <Segmented options={STATUS_LIST} value={status} onChange={setStatus} />

              <View style={{ marginTop: 16 }}>
                <Field label="Catatan untuk penghuni" icon="chatbubble-ellipses-outline" multiline
                  placeholder="Contoh: Teknisi akan memeriksa router besok pagi." value={catatan} onChangeText={setCatatan} />
              </View>

              <Button title="Simpan perubahan" icon="checkmark-circle" onPress={perbarui} loading={busy} />
              <Button title="Atur jadwal perbaikan" icon="calendar" variant="soft" onPress={aturJadwal} style={{ marginTop: 10 }} />
            </View>
          )}
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: F.xbold, fontSize: 26, letterSpacing: -0.6, color: '#fff' },
  sub: { fontFamily: F.reg, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  backdrop: { flex: 1, backgroundColor: 'rgba(8,30,28,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 22, paddingBottom: 32, width: '100%', maxWidth: 600, alignSelf: 'center' },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 18 },
  link: { fontFamily: F.bold, fontSize: 13, color: C.brandDark },
});
