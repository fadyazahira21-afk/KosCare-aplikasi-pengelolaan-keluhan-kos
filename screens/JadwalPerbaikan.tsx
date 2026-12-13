import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import JadwalRow from '../components/JadwalRow';
import { useToast } from '../components/Toast';
import { Button, Chip, Empty, ErrorBox, Field, IconBadge, Loading, SectionTitle } from '../components/ui';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchKeluhan, simpanJadwal } from '../lib/api';
import { C, F, KAT_ICON, STATUS, T, card } from '../theme';
import { Keluhan } from '../types';
import {
  hariIni, hariTanggal, jadwalMendatang, jamKeDb, jamTampil, kamarPendek, kelompokJadwal, tambahHari, tglJam, tglValid,
} from '../utils/format';

export default function JadwalPerbaikan({ navigation, route }: { navigation: any; route: any }) {
  const toast = useToast();
  const { data, loading, refreshing, error, reload } = useFocusLoad(fetchKeluhan, [] as Keluhan[]);
  const [sel, setSel] = useState<Keluhan | null>(null);
  const [tgl, setTgl] = useState('');
  const [mulai, setMulai] = useState('10.00');
  const [selesai, setSelesai] = useState('11.00');
  const [busy, setBusy] = useState(false);

  const pilih = (k: Keluhan) => {
    setSel(k);
    setTgl(k.jadwal?.tanggal ?? tambahHari(1));
    setMulai(k.jadwal ? jamTampil(k.jadwal.mulai) : '10.00');
    setSelesai(k.jadwal ? jamTampil(k.jadwal.selesai) : '11.00');
  };

  // Dibuka dari Kelola Keluhan dengan parameter keluhanId
  useEffect(() => {
    const id = route.params?.keluhanId;
    if (!id || data.length === 0) return;
    const k = data.find((x) => x.id === id);
    if (k) { pilih(k); navigation.setParams({ keluhanId: undefined }); }
  }, [route.params?.keluhanId, data]);

  const simpan = async () => {
    if (!sel) return;
    const a = jamKeDb(mulai);
    const b = jamKeDb(selesai);
    if (!tglValid(tgl)) { toast('Tanggal harus berformat TTTT-BB-HH, contoh 2026-12-20.', 'error'); return; }
    if (!a || !b) { toast('Jam harus berformat JJ.MM, contoh 10.00.', 'error'); return; }
    if (b <= a) { toast('Jam selesai harus setelah jam mulai.', 'error'); return; }
    setBusy(true);
    try {
      await simpanJadwal(sel, tgl, a, b);
      toast('Jadwal perbaikan disimpan.');
      setSel(null);
      reload();
    } catch (e: any) {
      toast(e?.message ?? 'Gagal menyimpan jadwal.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const mendatang = jadwalMendatang(data);
  const grup = kelompokJadwal(mendatang);
  const perlu = data.filter((k) => k.status !== 'Selesai' && (!k.jadwal || k.jadwal.tanggal < hariIni()));
  const selesaiList = data.filter((k) => k.status === 'Selesai').slice(0, 5);

  const hero = (
    <View>
      <Text style={s.h}>Jadwal perbaikan</Text>
      <Text style={s.sub}>{mendatang.length} terjadwal, {perlu.length} perlu dijadwalkan</Text>
    </View>
  );

  return (
    <Screen hero={hero} overlap={0} refreshing={refreshing} onRefresh={reload}>
      {error && <ErrorBox message={error} onRetry={reload} />}
      {loading ? <Loading /> : (
        <>
          {sel && (
            <View style={[card, s.form]}>
              <View style={s.formHead}>
                <IconBadge icon={KAT_ICON[sel.kategori] ?? 'construct'} color={STATUS[sel.status].fg} bg={STATUS[sel.status].bg} size={40} />
                <View style={{ flex: 1 }}>
                  <Text style={T.small}>Atur jadwal  •  {sel.kode}</Text>
                  <Text style={T.h3} numberOfLines={1}>{sel.judul}</Text>
                </View>
              </View>

              <Text style={[T.label, { marginBottom: 8 }]}>Pilih hari</Text>
              <View style={s.quick}>
                <Chip label="Hari ini" active={tgl === tambahHari(0)} onPress={() => setTgl(tambahHari(0))} />
                <Chip label="Besok" active={tgl === tambahHari(1)} onPress={() => setTgl(tambahHari(1))} />
                <Chip label="Lusa" active={tgl === tambahHari(2)} onPress={() => setTgl(tambahHari(2))} />
              </View>
              <Field label="Tanggal (TTTT-BB-HH)" icon="calendar-outline" value={tgl} onChangeText={setTgl} placeholder="2026-12-20" autoCapitalize="none" />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}><Field label="Mulai" icon="time-outline" value={mulai} onChangeText={setMulai} placeholder="10.00" /></View>
                <View style={{ flex: 1 }}><Field label="Selesai" icon="time-outline" value={selesai} onChangeText={setSelesai} placeholder="11.00" /></View>
              </View>
              <Button title="Simpan jadwal" icon="checkmark-circle" onPress={simpan} loading={busy} />
              <Button title="Batal" variant="outline" onPress={() => setSel(null)} style={{ marginTop: 10 }} />
            </View>
          )}

          {grup.length === 0 ? (
            <Empty icon="calendar-outline" title="Belum ada jadwal" sub="Pilih keluhan di bagian Perlu dijadwalkan untuk mulai mengatur." />
          ) : grup.map(([t, items]) => (
            <View key={t}>
              <Text style={s.date}>{hariTanggal(t)}</Text>
              {items.map((k) => <JadwalRow key={k.id} k={k} onPress={() => pilih(k)} />)}
            </View>
          ))}

          <SectionTitle title="Perlu dijadwalkan" />
          {perlu.length === 0 ? <Text style={T.small}>Semua keluhan aktif sudah terjadwal.</Text> : perlu.map((k) => (
            <View key={k.id} style={[card, s.need]}>
              <View style={{ flex: 1 }}>
                <Text style={T.small}>{k.kode}  •  {kamarPendek(k.kamar)}</Text>
                <Text style={[T.h3, { marginTop: 2 }]} numberOfLines={1}>{k.judul}</Text>
              </View>
              <Button title="Atur" variant="soft" onPress={() => pilih(k)} style={{ paddingVertical: 10, paddingHorizontal: 18 }} />
            </View>
          ))}

          <SectionTitle title="Sudah selesai" />
          {selesaiList.length === 0 ? <Text style={T.small}>Belum ada perbaikan yang selesai.</Text> : selesaiList.map((k) => (
            <View key={k.id} style={[card, s.need]}>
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
  form: { marginBottom: 20, borderWidth: 1.5, borderColor: C.brand },
  formHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  quick: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  need: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
});
