import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import KeluhanCard from '../components/KeluhanCard';
import { Chip, Empty, ErrorBox, Loading } from '../components/ui';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan } from '../lib/api';
import { F } from '../theme';
import { Keluhan, Status } from '../types';

const FILTER: ('Semua' | Status)[] = ['Semua', 'Menunggu', 'Diproses', 'Selesai'];

export default function RiwayatScreen({ navigation }: { navigation: any }) {
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);
  const [q, setQ] = useState('');
  const [f, setF] = useState<'Semua' | Status>('Semua');

  const list = data.filter((k) =>
    (f === 'Semua' || k.status === f) &&
    (q.trim() === '' || (k.judul + ' ' + k.kode).toLowerCase().includes(q.trim().toLowerCase())));

  const hero = (
    <View>
      <Text style={s.h}>Riwayat laporan</Text>
      <Text style={s.sub}>{list.length} dari {data.length} laporan, terbaru di atas</Text>
      <View style={s.search}>
        <Ionicons name="search" size={18} color="rgba(255,255,255,0.7)" />
        <TextInput style={[s.input, { outlineWidth: 0 } as any]} placeholder="Cari judul atau nomor laporan"
          placeholderTextColor="rgba(255,255,255,0.55)" value={q} onChangeText={setQ} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 14 }}>
        {FILTER.map((x) => <Chip key={x} label={x} active={f === x} onDark onPress={() => setF(x)} />)}
      </ScrollView>
    </View>
  );

  return (
    <Screen hero={hero} refreshing={refreshing} onRefresh={reload}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Loading /> : list.length === 0 ? (
        <Empty icon="search" title="Tidak ada laporan" sub="Coba ubah kata kunci atau filter status." />
      ) : (
        list.map((k) => <KeluhanCard key={k.id} k={k} onPress={() => navigation.navigate('Detail', { id: k.id })} />)
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: F.xbold, fontSize: 26, letterSpacing: -0.6, color: '#fff' },
  sub: { fontFamily: F.reg, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4, marginBottom: 16 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 13, fontFamily: F.reg, fontSize: 14, color: '#fff' },
});
