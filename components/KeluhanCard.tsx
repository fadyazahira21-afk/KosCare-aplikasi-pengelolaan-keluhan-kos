import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, F, KAT_ICON, STATUS, T, card } from '../theme';
import { Keluhan } from '../types';
import { IconBadge, StatusPill } from './ui';
import { kamarPendek, sudahLebihSehari, tglPendek } from '../utils/format';

export default function KeluhanCard({ k, onPress, owner }: { k: Keluhan; onPress: () => void; owner?: boolean }) {
  const perhatian = !!owner && k.status === 'Menunggu' && sudahLebihSehari(k.created_at);
  const st = STATUS[k.status];
  return (
    <Pressable onPress={onPress}
      style={({ pressed }) => [card, s.card, perhatian && { borderWidth: 1.5, borderColor: '#F6C9C3' }, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}>
      <IconBadge icon={KAT_ICON[k.kategori] ?? 'construct'} color={st.fg} bg={st.bg} />
      <View style={{ flex: 1 }}>
        <Text style={s.judul} numberOfLines={2}>{k.judul}</Text>
        <Text style={s.meta}>{k.kode}{owner ? `  •  ${kamarPendek(k.kamar)}` : ''}  •  {tglPendek(k.created_at)}</Text>
        <View style={s.row}>
          <StatusPill status={k.status} />
          {perhatian && (
            <View style={s.warn}>
              <Ionicons name="alert-circle" size={13} color={C.red} />
              <Text style={s.warnT}>Perlu perhatian</Text>
            </View>
          )}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#B5C4C1" style={{ alignSelf: 'center' }} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  judul: { ...T.h3, fontSize: 15 },
  meta: { ...T.small, marginTop: 3, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  warn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  warnT: { fontFamily: F.semi, fontSize: 11.5, color: C.red },
});
