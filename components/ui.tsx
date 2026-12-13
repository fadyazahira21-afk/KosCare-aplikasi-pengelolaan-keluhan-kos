import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, F, IconName, STATUS, T, card, shadow } from '../theme';
import { Status } from '../types';

export function Button({ title, onPress, variant = 'primary', icon, loading, disabled, style }: {
  title: string; onPress: () => void;
  variant?: 'primary' | 'soft' | 'light' | 'outline' | 'danger';
  icon?: IconName; loading?: boolean; disabled?: boolean; style?: ViewStyle;
}) {
  const off = !!disabled || !!loading;
  const fg = variant === 'primary' ? '#fff' : variant === 'danger' ? C.red : variant === 'light' ? C.deep : C.brandDark;
  const bg = { primary: C.deep, soft: C.mint, light: '#fff', outline: C.white, danger: C.redSoft }[variant];
  return (
    <Pressable onPress={onPress} disabled={off}
      style={({ pressed }) => [
        s.btn, { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: C.line },
        variant === 'primary' && shadow,
        pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] },
        off && { opacity: 0.5 }, style,
      ]}>
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon && <Ionicons name={icon} size={18} color={fg} />}
          <Text style={[s.btnText, { color: fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

export function StatusPill({ status }: { status: Status }) {
  const c = STATUS[status];
  return (
    <View style={[s.pill, { backgroundColor: c.bg }]}>
      <Ionicons name={c.icon} size={12} color={c.fg} />
      <Text style={[s.pillText, { color: c.fg }]}>{status}</Text>
    </View>
  );
}

export function IconBadge({ icon, color, bg, size = 44 }: { icon: IconName; color: string; bg: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.34, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.46} color={color} />
    </View>
  );
}

export function Field({ label, icon, right, ...props }: {
  label: string; icon?: IconName; right?: React.ReactNode;
} & TextInputProps) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[T.label, { marginBottom: 8 }]}>{label}</Text>
      <View style={[s.inputWrap, props.multiline && { alignItems: 'flex-start' }, focus && { borderColor: C.brand, backgroundColor: C.white }]}>
        {icon && <Ionicons name={icon} size={18} color={focus ? C.brand : C.muted} style={props.multiline ? { marginTop: 14 } : undefined} />}
        <TextInput
          placeholderTextColor="#9DB0AC"
          {...props}
          onFocus={(e) => { setFocus(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocus(false); props.onBlur?.(e); }}
          style={[s.input, props.multiline && { minHeight: 96, textAlignVertical: 'top' }, { outlineWidth: 0 } as any, props.style]}
        />
        {right}
      </View>
    </View>
  );
}

export function Chip({ label, active, onPress, onDark, icon }: {
  label: string; active: boolean; onPress: () => void; onDark?: boolean; icon?: IconName;
}) {
  const bg = onDark ? (active ? '#fff' : 'rgba(255,255,255,0.12)') : (active ? C.deep : C.white);
  const fg = onDark ? (active ? C.deep : 'rgba(255,255,255,0.85)') : (active ? '#fff' : C.body);
  return (
    <Pressable onPress={onPress}
      style={[s.chip, { backgroundColor: bg }, !onDark && !active && { borderWidth: 1, borderColor: C.line }]}>
      {icon && <Ionicons name={icon} size={14} color={fg} />}
      <Text style={[s.chipText, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<V extends string>({ options, value, onChange }: {
  options: V[]; value: V; onChange: (v: V) => void;
}) {
  return (
    <View style={s.segWrap}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[s.seg, value === o && s.segOn]}>
          <Text style={[s.segText, value === o && { color: '#fff' }]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function StatCard({ value, label, icon, fg, bg }: {
  value: number; label: string; icon: IconName; fg: string; bg: string;
}) {
  return (
    <View style={[card, { flex: 1, padding: 14 }]}>
      <IconBadge icon={icon} color={fg} bg={bg} size={36} />
      <Text style={s.statVal}>{value}</Text>
      <Text style={T.small}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={s.sec}>
      <Text style={T.h3}>{title}</Text>
      {action ? <Text style={s.secAction} onPress={onAction}>{action}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={[card, { alignItems: 'center', paddingVertical: 36 }]}>
      <ActivityIndicator size="large" color={C.brand} />
      <Text style={[T.small, { marginTop: 10 }]}>Memuat data...</Text>
    </View>
  );
}

export function Empty({ icon = 'file-tray-outline', title, sub }: { icon?: IconName; title: string; sub?: string }) {
  return (
    <View style={[card, { alignItems: 'center', paddingVertical: 30 }]}>
      <View style={s.emptyIcon}><Ionicons name={icon} size={26} color={C.brandDark} /></View>
      <Text style={[T.h3, { marginTop: 12 }]}>{title}</Text>
      {sub ? <Text style={[T.small, { textAlign: 'center', marginTop: 4, maxWidth: 260 }]}>{sub}</Text> : null}
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={s.err}>
      <Ionicons name="cloud-offline-outline" size={26} color={C.red} />
      <Text style={[T.body, { color: C.red, textAlign: 'center', marginVertical: 8 }]}>{message}</Text>
      <Button title="Coba lagi" icon="refresh" variant="outline" onPress={onRetry} style={{ paddingHorizontal: 22 }} />
    </View>
  );
}

const s = StyleSheet.create({
  btn: { flexDirection: 'row', gap: 8, paddingVertical: 15, paddingHorizontal: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  btnText: { fontFamily: F.bold, fontSize: 15 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 9, borderRadius: 20 },
  pillText: { fontFamily: F.bold, fontSize: 11.5 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#F3F7F6', borderWidth: 1.5, borderColor: 'transparent', borderRadius: 14, paddingHorizontal: 14 },
  input: { flex: 1, paddingVertical: 14, fontFamily: F.reg, fontSize: 14.5, color: C.ink },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 9, paddingHorizontal: 15, borderRadius: 22 },
  chipText: { fontFamily: F.semi, fontSize: 13 },
  segWrap: { flexDirection: 'row', backgroundColor: '#EAF1EF', borderRadius: 14, padding: 4 },
  seg: { flex: 1, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
  segOn: { backgroundColor: C.deep },
  segText: { fontFamily: F.bold, fontSize: 13, color: C.muted },
  statVal: { fontFamily: F.xbold, fontSize: 28, letterSpacing: -0.8, color: C.ink, marginTop: 10 },
  sec: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 12 },
  secAction: { fontFamily: F.bold, fontSize: 13, color: C.brandDark },
  emptyIcon: { width: 56, height: 56, borderRadius: 20, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  err: { backgroundColor: C.redSoft, borderRadius: 20, padding: 20, alignItems: 'center', marginBottom: 12 },
});
