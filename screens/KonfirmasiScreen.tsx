import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { Button, IconBadge, StatusPill } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { C, F, KAT_ICON, STATUS, T, card } from '../theme';
import { Keluhan } from '../types';
import { waktuLapor } from '../utils/format';

export default function KonfirmasiScreen({ navigation, route }: { navigation: any; route: any }) {
  const { profile } = useAuth();
  const k: Keluhan = route.params.keluhan;
  const st = STATUS[k.status];

  const hero = (
    <View style={{ alignItems: 'center', paddingTop: 16 }}>
      <View style={s.ring}><View style={s.circle}><Ionicons name="checkmark" size={40} color="#fff" /></View></View>
      <Text style={s.h}>Laporan terkirim</Text>
      <Text style={s.sub}>Terima kasih, {profile?.nama.split(' ')[0]}. Pemilik kos sudah menerima laporanmu dan akan segera menanganinya.</Text>
    </View>
  );

  return (
    <Screen hero={hero}>
      <View style={card}>
        <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <IconBadge icon={KAT_ICON[k.kategori] ?? 'construct'} color={st.fg} bg={st.bg} />
          <View style={{ flex: 1 }}>
            <Text style={T.small}>{k.kode}</Text>
            <Text style={T.h3} numberOfLines={2}>{k.judul}</Text>
          </View>
        </View>
        <View style={s.divider} />
        <Row icon="pricetag-outline" text={k.kategori} />
        <Row icon="location-outline" text={`${k.kamar}, ${profile?.kos}`} />
        <Row icon="time-outline" text={waktuLapor(k.created_at)} />
        <View style={{ marginTop: 6 }}><StatusPill status={k.status} /></View>
      </View>

      <View style={s.tip}>
        <Ionicons name="notifications-outline" size={20} color={C.blue} />
        <Text style={s.tipT}>Pantau perkembangannya kapan saja lewat menu Riwayat.</Text>
      </View>

      <Button title="Lihat detail laporan" icon="document-text" onPress={() => navigation.replace('Detail', { id: k.id })} style={{ marginTop: 22 }} />
      <Button title="Kembali ke beranda" variant="outline" onPress={() => navigation.navigate('Tabs', { screen: 'Beranda' })} style={{ marginTop: 10 }} />
    </Screen>
  );
}

function Row({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }) {
  return (
    <View style={s.row}>
      <Ionicons name={icon} size={16} color={C.muted} />
      <Text style={[T.body, { flex: 1 }]}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  ring: { width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(94,224,203,0.2)', alignItems: 'center', justifyContent: 'center' },
  circle: { width: 70, height: 70, borderRadius: 35, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
  h: { fontFamily: F.xbold, fontSize: 25, letterSpacing: -0.5, color: '#fff', marginTop: 16 },
  sub: { fontFamily: F.reg, fontSize: 13.5, lineHeight: 20, color: 'rgba(255,255,255,0.78)', textAlign: 'center', marginTop: 6, maxWidth: 320 },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  tip: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.blueSoft, borderRadius: 16, padding: 14, marginTop: 14 },
  tipT: { flex: 1, fontFamily: F.semi, fontSize: 13, color: C.blue },
});
