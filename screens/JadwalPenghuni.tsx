import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import JadwalRow from '../components/JadwalRow';
import { Empty, ErrorBox, Loading, SectionTitle } from '../components/ui';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan } from '../lib/api';
import { C, F, T, card } from '../theme';
import { Keluhan } from '../types';
import { hariTanggal, jadwalMendatang, kelompokJadwal, tglJam } from '../utils/format';

export default function JadwalPenghuni({ navigation }: { navigation: any }) {
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);
  const mendatang = jadwalMendatang(data);
  const grup = kelompokJadwal(mendatang);
  const selesai = data.filter((k) => k.status === 'Selesai').slice(0, 5);

  const hero = (
    <View>
      <Text style={s.h}>Jadwal perbaikan</Text>
      <Text style={s.sub}>{mendatang.length > 0 ? `${mendatang.length} kunjungan teknisi akan datang` : 'Belum ada kunjungan teknisi'}</Text>
    </View>
  );

  return (
    <Screen hero={hero} overlap={0} refreshing={refreshing} onRefresh={reload}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Loading /> : (
        <>
          {grup.length === 0 ? (
            <Empty icon="calendar-outline" title="Belum ada jadwal" sub="Jadwal muncul setelah pemilik kos mengaturnya." />
          ) : grup.map(([tgl, items]) => (
            <View key={tgl}>
              <Text style={s.date}>{hariTanggal(tgl)}</Text>
              {items.map((k) => <JadwalRow key={k.id} k={k} onPress={() => navigation.navigate('Detail', { id: k.id })} />)}
            </View>
          ))}

          <SectionTitle title="Sudah selesai" />
          {selesai.length === 0 ? <Text style={T.small}>Belum ada perbaikan yang selesai.</Text> : selesai.map((k) => (
            <View key={k.id} style={[card, s.done]}>
              <Ionicons name="checkmark-circle" size={24} color={C.brand} />
              <View style={{ flex: 1 }}>
                <Text style={T.h3} numberOfLines={1}>{k.judul}</Text>
                <Text style={T.small}>{k.kode}  •  {tglJam(k.updated_at)}</Text>
              </View>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const s = StyleSheet.create({
  h: { fontFamily: F.xbold, fontSize: 26, letterSpacing: -0.6, color: '#fff' },
  sub: { fontFamily: F.reg, fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  date: { fontFamily: F.bold, fontSize: 13, color: C.muted, marginBottom: 10, marginTop: 4 },
  done: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
});
