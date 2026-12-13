import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import KeluhanCard from '../components/KeluhanCard';
import { Button, Empty, ErrorBox, Loading, SectionTitle, StatCard } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan } from '../lib/api';
import { C, F, T, card } from '../theme';
import { Keluhan } from '../types';
import { hariTanggal, inisial, jadwalMendatang, jamTampil } from '../utils/format';

export default function BerandaPenghuni({ navigation }: { navigation: any }) {
  const { profile } = useAuth();
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);

  const aktif = data.filter((k) => k.status !== 'Selesai').length;
  const selesai = data.length - aktif;
  const next = jadwalMendatang(data)[0];

  const hero = (
    <View style={s.top}>
      <View style={{ flex: 1 }}>
        <Text style={s.hi}>Selamat datang,</Text>
        <Text style={s.name} numberOfLines={1}>{profile?.nama}</Text>
        <View style={s.loc}>
          <Ionicons name="location" size={13} color="#5EE0CB" />
          <Text style={s.locT}>{profile?.kos}, Kamar {profile?.kamar}</Text>
        </View>
      </View>
      <View style={s.avatar}><Text style={s.avatarT}>{inisial(profile?.nama ?? '')}</Text></View>
    </View>
  );

  return (
    <Screen hero={hero} refreshing={refreshing} onRefresh={reload}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <StatCard value={aktif} label="Laporan aktif" icon="time" fg={C.blue} bg={C.blueSoft} />
        <StatCard value={selesai} label="Sudah selesai" icon="checkmark-done" fg={C.brandDark} bg={C.mint} />
      </View>

      <View style={s.cta}>
        <View style={s.ctaC} />
        <Text style={s.ctaH}>Ada yang rusak di kosmu?</Text>
        <Text style={s.ctaP}>Laporkan sekarang. Kamu bisa memantau penanganannya langsung dari sini.</Text>
        <Button title="Buat laporan" icon="add-circle" variant="light" onPress={() => navigation.navigate('FormKeluhan')}
          style={{ alignSelf: 'flex-start', paddingHorizontal: 20, marginTop: 16 }} />
      </View>

      {error && <View style={{ marginTop: 16 }}><ErrorBox message={error} onRetry={reload} /></View>}

      <SectionTitle title="Laporan terbaru" action="Lihat semua" onAction={() => navigation.navigate('Riwayat')} />
      {loading ? <Loading /> : data.length === 0 ? (
        <Empty icon="clipboard-outline" title="Belum ada laporan" sub="Semua aman? Kalau ada kerusakan, tekan Buat laporan." />
      ) : (
        data.slice(0, 2).map((k) => <KeluhanCard key={k.id} k={k} onPress={() => navigation.navigate('Detail', { id: k.id })} />)
      )}

      <SectionTitle title="Jadwal terdekat" action="Lihat jadwal" onAction={() => navigation.navigate('Jadwal')} />
      {next ? (
        <Pressable style={[card, s.jadwal]} onPress={() => navigation.navigate('Detail', { id: next.id })}>
          <View style={s.dateBox}>
            <Text style={s.dateDay}>{next.jadwal!.tanggal.slice(8)}</Text>
            <Text style={s.dateMon}>{hariTanggal(next.jadwal!.tanggal).split(' ')[2].slice(0, 3)}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={T.h3} numberOfLines={1}>{next.judul}</Text>
            <Text style={[T.small, { marginTop: 3 }]}>{jamTampil(next.jadwal!.mulai)} sampai {jamTampil(next.jadwal!.selesai)}, teknisi datang ke kamarmu</Text>
          </View>
        </Pressable>
      ) : (
        <Empty icon="calendar-outline" title="Belum ada jadwal perbaikan" sub="Jadwal muncul setelah pemilik kos mengaturnya." />
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  hi: { fontFamily: F.reg, fontSize: 13.5, color: 'rgba(255,255,255,0.7)' },
  name: { fontFamily: F.xbold, fontSize: 26, letterSpacing: -0.6, color: '#fff', marginTop: 2 },
  loc: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8 },
  locT: { fontFamily: F.semi, fontSize: 12.5, color: 'rgba(255,255,255,0.85)' },
  avatar: { width: 50, height: 50, borderRadius: 18, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
  avatarT: { fontFamily: F.xbold, fontSize: 17, color: '#fff' },
  cta: { backgroundColor: C.brand, borderRadius: 24, padding: 20, marginTop: 14, overflow: 'hidden' },
  ctaC: { position: 'absolute', right: -30, top: -30, width: 130, height: 130, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.14)' },
  ctaH: { fontFamily: F.xbold, fontSize: 19, letterSpacing: -0.4, color: '#fff' },
  ctaP: { fontFamily: F.reg, fontSize: 13.5, lineHeight: 20, color: 'rgba(255,255,255,0.88)', marginTop: 6, maxWidth: 280 },
  jadwal: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  dateBox: { width: 56, paddingVertical: 10, borderRadius: 16, backgroundColor: C.deep, alignItems: 'center' },
  dateDay: { fontFamily: F.xbold, fontSize: 21, color: '#fff' },
  dateMon: { fontFamily: F.semi, fontSize: 11.5, color: 'rgba(255,255,255,0.7)' },
});
