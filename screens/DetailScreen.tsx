import React, { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import FotoLaporan from '../components/FotoLaporan';
import { Button, ErrorBox, Loading, StatusPill } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhanById } from '../lib/api';
import { C, F, KAT_ICON, T, card } from '../theme';
import { Keluhan } from '../types';
import { hariTanggal, jamTampil, waktuLapor } from '../utils/format';

type StepState = 'done' | 'now' | 'todo';

function Step({ state, title, sub, last }: { state: StepState; title: string; sub: string; last?: boolean }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      <View style={{ alignItems: 'center', width: 30 }}>
        <View style={[s.dot, state === 'done' && { backgroundColor: C.brand, borderColor: C.brand }, state === 'now' && { borderColor: C.blue, backgroundColor: C.blueSoft }]}>
          {state === 'done' && <Ionicons name="checkmark" size={15} color="#fff" />}
          {state === 'now' && <Ionicons name="construct" size={13} color={C.blue} />}
        </View>
        {!last && <View style={[s.line, state === 'done' && { backgroundColor: C.brand }]} />}
      </View>
      <View style={{ flex: 1, paddingLeft: 12, paddingBottom: last ? 0 : 20 }}>
        <Text style={[T.h3, state === 'todo' && { color: C.muted }]}>{title}</Text>
        <Text style={[T.small, { marginTop: 2 }]}>{sub}</Text>
      </View>
    </View>
  );
}

export default function DetailScreen({ navigation, route }: { navigation: any; route: any }) {
  const { profile } = useAuth();
  const id: number = route.params.id;
  const loader = useCallback(() => fetchKeluhanById(id), [id]);
  const { data: k, loading, refreshing, error, reload } = useFocusLoad<Keluhan | null>(loader, null);

  if (loading) return <Screen inset={false}><Loading /></Screen>;
  if (error || !k) return <Screen inset={false}><ErrorBox message={error ?? 'Laporan tidak ditemukan.'} onRetry={reload} /></Screen>;

  const proses: StepState = k.status === 'Menunggu' ? 'todo' : k.status === 'Diproses' ? 'now' : 'done';
  const selesai: StepState = k.status === 'Selesai' ? 'done' : 'todo';

  const hero = (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={s.kode}>{k.kode}</Text>
        <StatusPill status={k.status} />
      </View>
      <Text style={s.judul}>{k.judul}</Text>
      <View style={s.metaRow}>
        <Ionicons name={KAT_ICON[k.kategori] ?? 'construct'} size={14} color="#5EE0CB" />
        <Text style={s.meta}>{k.kategori}, {k.kamar}, {profile?.kos}</Text>
      </View>
    </View>
  );

  return (
    <Screen hero={hero} inset={false} refreshing={refreshing} onRefresh={reload}>
      <View style={card}>
        <Text style={T.h3}>Laporan</Text>
        <Text style={[T.body, { marginTop: 8 }]}>{k.deskripsi}</Text>
        <Text style={[T.small, { marginTop: 10 }]}>Dilaporkan {waktuLapor(k.created_at)}</Text>
        {k.foto_url ? <FotoLaporan uri={k.foto_url} /> : null}
      </View>

      <View style={[card, { marginTop: 14 }]}>
        <Text style={[T.h3, { marginBottom: 16 }]}>Perkembangan</Text>
        <Step state="done" title="Laporan diterima" sub={waktuLapor(k.created_at)} />
        <Step state={proses} title="Sedang diproses"
          sub={k.jadwal ? 'Teknisi sudah dijadwalkan' : k.status === 'Menunggu' ? 'Menunggu penanganan pemilik' : 'Sedang ditangani'} />
        <Step state={selesai} last title="Selesai" sub={k.status === 'Selesai' ? 'Perbaikan telah selesai' : 'Belum tercapai'} />
      </View>

      {k.catatan_pemilik && (
        <View style={s.note}>
          <Ionicons name="chatbubble-ellipses" size={20} color={C.brandDark} />
          <View style={{ flex: 1 }}>
            <Text style={s.noteH}>Catatan pemilik</Text>
            <Text style={[T.body, { marginTop: 2 }]}>{k.catatan_pemilik}</Text>
          </View>
        </View>
      )}

      {k.jadwal && (
        <View style={s.sched}>
          <View style={s.schedIcon}><Ionicons name="calendar" size={22} color={C.deep} /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.schedH}>Jadwal perbaikan</Text>
            <Text style={s.schedT}>{hariTanggal(k.jadwal.tanggal)}</Text>
            <Text style={s.schedT}>{jamTampil(k.jadwal.mulai)} sampai {jamTampil(k.jadwal.selesai)}</Text>
          </View>
        </View>
      )}

      <Button title={profile?.role === 'pemilik' ? 'Kembali' : 'Kembali ke riwayat'} variant="outline" onPress={() => navigation.goBack()} style={{ marginTop: 22 }} />
    </Screen>
  );
}

const s = StyleSheet.create({
  kode: { fontFamily: F.semi, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  judul: { fontFamily: F.xbold, fontSize: 23, letterSpacing: -0.5, lineHeight: 29, color: '#fff', marginTop: 10 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  meta: { fontFamily: F.reg, fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  dot: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.line, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  line: { flex: 1, width: 3, minHeight: 20, backgroundColor: C.line, marginVertical: 3, borderRadius: 2 },
  note: { flexDirection: 'row', gap: 12, backgroundColor: C.mint, borderRadius: 20, padding: 16, marginTop: 14 },
  noteH: { fontFamily: F.bold, fontSize: 12.5, color: C.brandDark },
  sched: { flexDirection: 'row', gap: 14, alignItems: 'center', backgroundColor: C.deep, borderRadius: 20, padding: 16, marginTop: 14 },
  schedIcon: { width: 48, height: 48, borderRadius: 16, backgroundColor: '#5EE0CB', alignItems: 'center', justifyContent: 'center' },
  schedH: { fontFamily: F.semi, fontSize: 12, color: 'rgba(255,255,255,0.7)' },
  schedT: { fontFamily: F.bold, fontSize: 14, color: '#fff', marginTop: 2 },
});