import React, { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { useToast } from '../components/Toast';
import { Button, Field } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { gantiPassword } from '../lib/api';
import { C, F, IconName, T, card } from '../theme';
import { konfirmasi } from '../utils/confirm';
import { inisial } from '../utils/format';

function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={s.row}>
      <View style={s.rowIcon}><Ionicons name={icon} size={18} color={C.brandDark} /></View>
      <View style={{ flex: 1 }}>
        <Text style={T.small}>{label}</Text>
        <Text style={T.h3} numberOfLines={1}>{value}</Text>
      </View>
    </View>
  );
}

export default function ProfilScreen() {
  const { profile, session, signOut } = useAuth();
  const toast = useToast();

  const [open, setOpen] = useState(false);
  const [lama, setLama] = useState('');
  const [baru, setBaru] = useState('');
  const [ulang, setUlang] = useState('');
  const [lihat, setLihat] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!profile) return null;

  const tutup = () => {
    if (!busy) setOpen(false);
  };

  const buka = () => {
    setLama(''); setBaru(''); setUlang(''); setLihat(false);
    setOpen(true);
  };

  const simpan = async () => {
    const email = session?.user.email;
    if (!email) return toast('Email akun tidak ditemukan.', 'error');
    if (!lama) return toast('Isi kata sandi lama.', 'error');
    if (baru.length < 6) return toast('Kata sandi baru minimal 6 karakter.', 'error');
    if (baru === lama) return toast('Kata sandi baru harus berbeda dari yang lama.', 'error');
    if (baru !== ulang) return toast('Konfirmasi kata sandi tidak sama.', 'error');

    setBusy(true);
    try {
      await gantiPassword(email, lama, baru);
      setOpen(false);
      toast('Kata sandi berhasil diganti.');
    } catch (e: any) {
      toast(e?.message ?? 'Gagal mengganti kata sandi.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const mata = (
    <Pressable hitSlop={8} onPress={() => setLihat(!lihat)}>
      <Ionicons name={lihat ? 'eye-outline' : 'eye-off-outline'} size={19} color={C.muted} />
    </Pressable>
  );

  const hero = (
    <View style={{ alignItems: 'center', paddingTop: 6 }}>
      <View style={s.avatar}><Text style={s.avatarT}>{inisial(profile.nama)}</Text></View>
      <Text style={s.nama}>{profile.nama}</Text>
      <View style={s.role}>
        <Ionicons name={profile.role === 'pemilik' ? 'key' : 'person'} size={12} color={C.deep} />
        <Text style={s.roleT}>{profile.role === 'pemilik' ? 'Pemilik kos' : 'Penghuni'}</Text>
      </View>
    </View>
  );

  return (
    <>
      <Screen hero={hero}>
        <View style={card}>
          <Row icon="business" label="Kos" value={profile.kos} />
          {profile.kamar ? <Row icon="bed" label="Kamar" value={profile.kamar} /> : null}
          <Row icon="mail" label="Email" value={session?.user.email ?? '-'} />
        </View>

        <Button title="Ganti kata sandi" icon="lock-closed" variant="soft" style={{ marginTop: 20 }} onPress={buka} />
        <Button title="Keluar dari akun" icon="log-out-outline" variant="danger" style={{ marginTop: 10 }}
          onPress={() => konfirmasi('Keluar', 'Yakin ingin keluar dari akun ini?', 'Keluar', signOut)} />
        <Text style={[T.small, { textAlign: 'center', marginTop: 22 }]}>KosCare v2.2, Kelompok 2</Text>
      </Screen>

      <Modal visible={open} transparent animationType="slide" onRequestClose={tutup}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
          <Pressable style={{ flex: 1 }} onPress={tutup} />
          <View style={s.sheet}>
            <View style={s.handle} />
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={[T.h2, { marginBottom: 4 }]}>Ganti kata sandi</Text>
              <Text style={[T.small, { marginBottom: 18 }]}>Masukkan kata sandi lama, lalu pilih kata sandi baru.</Text>

              <Field label="Kata sandi lama" icon="lock-closed-outline" value={lama} onChangeText={setLama}
                secureTextEntry={!lihat} autoCapitalize="none" autoCorrect={false} right={mata} />
              <Field label="Kata sandi baru" icon="key-outline" placeholder="Minimal 6 karakter" value={baru} onChangeText={setBaru}
                secureTextEntry={!lihat} autoCapitalize="none" autoCorrect={false} />
              <Field label="Ulangi kata sandi baru" icon="checkmark-circle-outline" value={ulang} onChangeText={setUlang}
                secureTextEntry={!lihat} autoCapitalize="none" autoCorrect={false} />

              <Button title="Simpan kata sandi" icon="checkmark-circle" onPress={simpan} loading={busy} />
              <Button title="Batal" variant="outline" disabled={busy} onPress={tutup} style={{ marginTop: 10 }} />
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  avatar: { width: 84, height: 84, borderRadius: 30, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
  avatarT: { fontFamily: F.xbold, fontSize: 30, color: '#fff' },
  nama: { fontFamily: F.xbold, fontSize: 22, letterSpacing: -0.4, color: '#fff', marginTop: 14 },
  role: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#5EE0CB', paddingVertical: 5, paddingHorizontal: 12, borderRadius: 20, marginTop: 8 },
  roleT: { fontFamily: F.bold, fontSize: 12, color: C.deep },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  rowIcon: { width: 40, height: 40, borderRadius: 14, backgroundColor: C.mint, alignItems: 'center', justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(8,30,28,0.55)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 22, paddingBottom: 32, width: '100%', maxWidth: 600, maxHeight: '92%', alignSelf: 'center' },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 18 },
});