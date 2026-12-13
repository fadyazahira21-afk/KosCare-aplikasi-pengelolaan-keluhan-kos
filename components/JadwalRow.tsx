import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, F, T, card } from '../theme';
import { Keluhan } from '../types';
import { StatusPill } from './ui';
import { jamTampil } from '../utils/format';

export default function JadwalRow({ k, onPress }: { k: Keluhan; onPress?: () => void }) {
  const j = k.jadwal!;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [card, s.row, pressed && { opacity: 0.9 }]}>
      <View style={s.time}>
        <Text style={s.start}>{jamTampil(j.mulai)}</Text>
        <Text style={s.end}>{jamTampil(j.selesai)}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={T.h3} numberOfLines={1}>{k.judul}</Text>
        <Text style={[T.small, { marginTop: 2, marginBottom: 8 }]}>{k.kode}  •  {k.kamar}</Text>
        <StatusPill status={k.status} />
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 14, marginBottom: 12, alignItems: 'center' },
  time: { width: 62, paddingVertical: 12, borderRadius: 16, backgroundColor: C.deep, alignItems: 'center' },
  start: { fontFamily: F.xbold, fontSize: 16, color: '#fff' },
  end: { fontFamily: F.reg, fontSize: 11.5, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
});
