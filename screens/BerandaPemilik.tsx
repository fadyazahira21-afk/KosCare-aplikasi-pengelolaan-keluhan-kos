import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import KeluhanCard from '../components/KeluhanCard';
import { Empty, ErrorBox, Loading, SectionTitle, StatCard } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan } from '../lib/api';
import { C, F, T, card } from '../theme';
import { Keluhan } from '../types';
import { hariTanggal, jadwalMendatang, jamTampil, kamarPendek } from '../utils/format';

export default function BerandaPemilik({ navigation }: { navigation: any }) {
  const { profile } = useAuth();
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);

  const hitung = (st: string) => data.filter((k) => k.status === st).length;
  const menunggu = hitung('Menunggu');
  const terbaru = data.filter((k) => k.status !== 'Selesai').slice(0, 3);
  const mendatang = jadwalMendatang(data);
  const next = mendatang[0];
  const sameDay = next ? mendatang.filter((k) => k.jadwal!.tanggal === next.jadwal!.tanggal).length : 0;

  const hero = (
    <View>
      <Text style={s.hi}>Halo, {profile?.nama}</Text>
      <Text style={s.h}>{menunggu > 0 ? `${menunggu} keluhan menunggu penanganan` : 'Semua keluhan sudah ditangani'}</Text>
      <View style={s.loc}>
        <Ionicons name="business" size={13} color="#5EE0CB" />
        <Text style={s.locT}>{profile?.kos}</Text>
      </View>
    </View>
  );

  return (
    <Screen hero={hero} refreshing={refreshing} onRefresh={reload}>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <StatCard value={menunggu} label="Menunggu" icon="time" fg={C.amber} bg={C.amberSoft} />
        <StatCard value={hitung('Diproses')} label="Diproses" icon="construct" fg={C.blue} bg={C.blueSoft} />
        <StatCard value={hitung('Selesai')} label="Selesai" icon="checkmark-done" fg={C.brandDark} bg={C.mint} />
      </View>

      {error && <View style={{ marginTop: 16 }}><ErrorBox message={error} onRetry={reload} /></View>}

      <SectionTitle title="Perlu ditangani" action="Semua keluhan" onAction={() => navigation.navigate('Keluhan')} />
      {loading ? <Loading /> : terbaru.length === 0 ? (
        <Empty icon="checkmark-done" title="Tidak ada keluhan aktif" sub="Semua laporan sudah selesai ditangani." />
      ) : terbaru.map((k) => (
        <KeluhanCard key={k.id} k={k} owner onPress={() => navigation.navigate('Detail', { id: k.id })} />
      ))}

      <SectionTitle title="Jadwal perbaikan terdekat" action="Lihat jadwal" onAction={() => navigation.navigate('Jadwal')} />
      {next ? (
        <Pressable style={[card, s.jadwal]} onPress={() => navigation.navigate('Jadwal')}>
          <View style={s.dateIcon}><Ionicons name="calendar" size={22} color="#fff" /></View>
          <View style={{ flex: 1 }}>
            <Text style={T.h3}>{hariTanggal(next.jadwal!.tanggal)}</Text>
            <Text style={[T.body, { marginTop: 2 }]} numberOfLines={1}>
              {jamTampil(next.jadwal!.mulai)}, {kamarPendek(next.kamar)}: {next.judul}
            </Text>
            <Text style={s.count}>{sameDay} perbaikan pada tanggal ini</Text>
          </View>
        </Pressable>
      ) : (
        <Empty icon="calendar-outline" title="Belum ada jadwal perbaikan" sub="Atur jadwal dari menu Keluhan." />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  hi: { fontFamily: F.reg, fontSize: 13.5, color: 'rgba(255,255,255,0.7)' },
  h: { fontFamily: F.xbold, fontSize: 24, letterSpacing: -0.5, lineHeight: 30, color: '#fff', marginTop: 4, maxWidth: 320 },
  loc: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  locT: { fontFamily: F.semi, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  jadwal: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dateIcon: { width: 50, height: 50, borderRadius: 17, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' },
  count: { fontFamily: F.bold, fontSize: 12, color: C.brandDark, marginTop: 6 },
});
