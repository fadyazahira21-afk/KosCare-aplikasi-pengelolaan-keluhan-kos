import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import type { Status } from './types/index';;

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export const C = {
  deep: '#0B3B38',       // teal tua: identitas utama (hero, tombol utama)
  brand: '#12A594',      // teal cerah: aksen
  brandDark: '#0C8577',
  mint: '#E3F5F1',
  ink: '#13211F',
  body: '#415552',
  muted: '#7A8D8A',
  line: '#E4ECEA',
  bg: '#F3F7F6',
  white: '#FFFFFF',
  amber: '#D98A00', amberSoft: '#FFF3D6',
  blue: '#3A6FE0', blueSoft: '#E7EEFF',
  red: '#D9473A', redSoft: '#FDEBE8',
};

export const F = {
  reg: 'PlusJakartaSans_500Medium',
  semi: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  xbold: 'PlusJakartaSans_800ExtraBold',
};

// Gaya teks siap pakai (sebarkan dengan ...T.h1 dst.)
export const T = {
  h1: { fontFamily: F.xbold, fontSize: 26, letterSpacing: -0.6, color: C.ink },
  h2: { fontFamily: F.xbold, fontSize: 20, letterSpacing: -0.4, color: C.ink },
  h3: { fontFamily: F.bold, fontSize: 15.5, color: C.ink },
  body: { fontFamily: F.reg, fontSize: 14, lineHeight: 21, color: C.body },
  small: { fontFamily: F.reg, fontSize: 12.5, color: C.muted },
  label: { fontFamily: F.bold, fontSize: 12.5, color: C.ink },
};

export const STATUS: Record<Status, { fg: string; bg: string; icon: IconName }> = {
  Menunggu: { fg: C.amber, bg: C.amberSoft, icon: 'time' },
  Diproses: { fg: C.blue, bg: C.blueSoft, icon: 'construct' },
  Selesai: { fg: C.brandDark, bg: C.mint, icon: 'checkmark-circle' },
};

export const KAT_ICON: Record<string, IconName> = {
  Air: 'water',
  'Wi-Fi': 'wifi',
  Kebocoran: 'rainy',
  Listrik: 'flash',
  Kebersihan: 'sparkles',
  'Fasilitas Lainnya': 'construct',
};

export const shadow = {
  shadowColor: '#0B3B38', shadowOpacity: 0.08, shadowRadius: 16,
  shadowOffset: { width: 0, height: 6 }, elevation: 3,
};

export const card = {
  backgroundColor: C.white, borderRadius: 20, padding: 16, ...shadow,
};
