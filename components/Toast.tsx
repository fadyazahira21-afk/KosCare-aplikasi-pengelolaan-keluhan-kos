import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, F, shadow } from '../theme';

type Show = (text: string, type?: 'success' | 'error') => void;
const Ctx = createContext<Show>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const [t, setT] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback<Show>((text, type = 'success') => {
    if (timer.current) clearTimeout(timer.current);
    setT({ text, type });
    timer.current = setTimeout(() => setT(null), 3200);
  }, []);

  const err = t?.type === 'error';
  return (
    <Ctx.Provider value={show}>
      {children}
      {t && (
        <Pressable onPress={() => setT(null)} style={[s.bar, shadow, { top: insets.top + 10, backgroundColor: err ? '#7A1F17' : C.deep }]}>
          <Ionicons name={err ? 'alert-circle' : 'checkmark-circle'} size={20} color={err ? '#FFB4AB' : '#5EE0CB'} />
          <Text style={s.text}>{t.text}</Text>
        </Pressable>
      )}
    </Ctx.Provider>
  );
}

const s = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, zIndex: 100, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 13, paddingHorizontal: 16, borderRadius: 16, maxWidth: 520, alignSelf: 'center' },
  text: { flex: 1, fontFamily: F.semi, fontSize: 13.5, color: '#fff' },
});
