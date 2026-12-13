
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Screen from '../components/Screen';
import { useToast } from '../components/Toast';
import { Button, Empty, ErrorBox, Field, Loading } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useFocusLoad } from '../hooks/useFocusLoad';
import { fetchPenghuni, tambahAnggota } from '../lib/api';
import { C, F, T, card } from '../theme';
import { Profile } from '../types';
import { inisial } from '../utils/format';

// Karakter dibuat mudah dibaca
const CHARS = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const acak = (n = 8) =>
  Array.from(
    { length: n },
    () => CHARS[Math.floor(Math.random() * CHARS.length)]
  ).join('');

type Hasil = {
  nama: string;
  email: string;
  password: string;
  kamar: string;
};

export default function KelolaPenghuni() {
  const toast = useToast();
  const { profile } = useAuth();

  const {
    data,
    loading,
    refreshing,
    error,
    reload,
  } = useFocusLoad(fetchPenghuni, [] as Profile[]);

  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState('');
  const [kamar, setKamar] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState(acak());
  const [lihat, setLihat] = useState(true);
  const [busy, setBusy] = useState(false);
  const [hasil, setHasil] = useState<Hasil | null>(null);

  // Menutup modal dengan aman
  const tutup = () => {
    if (!busy) {
      setOpen(false);
    }
  };

  const buka = () => {
    setNama('');
    setKamar('');
    setEmail('');
    setPassword(acak());
    setLihat(true);
    setHasil(null);
    setOpen(true);
  };

  const simpan = async () => {
    if (nama.trim().length < 2) {
      return toast('Nama minimal 2 karakter.', 'error');
    }

    if (!kamar.trim()) {
      return toast('Nomor kamar wajib diisi.', 'error');
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return toast('Format email tidak valid.', 'error');
    }

    if (password.length < 6) {
      return toast('Kata sandi minimal 6 karakter.', 'error');
    }

    setBusy(true);

    try {
      const p = await tambahAnggota({
        nama: nama.trim(),
        email: email.trim(),
        password,
        kamar: kamar.trim(),
      });

      setHasil({
        nama: p.nama,
        email: p.email ?? email.trim(),
        password,
        kamar: p.kamar ?? kamar.trim(),
      });

      reload();
    } catch (e: any) {
      toast(e?.message ?? 'Gagal menambah penghuni.', 'error');
    } finally {
      setBusy(false);
    }
  };

  const bagikan = async () => {
    if (!hasil) return;

    const pesan =
      `Halo ${hasil.nama}, akun KosCare kamu sudah dibuat.\n\n` +
      `Email: ${hasil.email}\nKata sandi: ${hasil.password}\n\n` +
      `Masuk lewat tombol "Penghuni", lalu segera simpan kata sandi ini dengan aman.`;

    try {
      await Share.share({ message: pesan });
    } catch {
      toast('Tidak bisa membuka menu bagikan.', 'error');
    }
  };

  const hero = (
    <View>
      <Text style={s.h}>Penghuni</Text>
      <Text style={s.sub}>
        {loading
          ? 'Memuat...'
          : `${data.length} penghuni terdaftar di ${profile?.kos}`}
      </Text>

      <Button
        title="Tambah penghuni"
        icon="person-add"
        variant="light"
        onPress={buka}
        style={{ marginTop: 16 }}
      />
    </View>
  );

  return (
    <>
      <Screen hero={hero} refreshing={refreshing} onRefresh={reload}>
        {error && <ErrorBox message={error} onRetry={reload} />}

        {loading ? (
          <Loading />
        ) : data.length === 0 ? (
          <Empty
            icon="people-outline"
            title="Belum ada penghuni"
            sub="Ketuk Tambah penghuni untuk membuat akun penghuni pertama."
          />
        ) : (
          data.map((p) => (
            <View key={p.id} style={[card, s.row]}>
              <View style={s.avatar}>
                <Text style={s.avatarT}>{inisial(p.nama)}</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={T.h3} numberOfLines={1}>
                  {p.nama}
                </Text>
                <Text
                  style={[T.small, { marginTop: 2 }]}
                  numberOfLines={1}
                >
                  {p.email ?? 'Email belum tercatat'}
                </Text>
              </View>

              {p.kamar ? (
                <View style={s.kamar}>
                  <Ionicons name="bed" size={12} color={C.brandDark} />
                  <Text style={s.kamarT}>{p.kamar}</Text>
                </View>
              ) : null}
            </View>
          ))
        )}
      </Screen>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={tutup}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={s.backdrop}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={tutup}
          />

          <View style={s.sheet}>
            <View style={s.handle} />

            {hasil ? (
              <ScrollView keyboardShouldPersistTaps="handled">
                <View style={{ alignItems: 'center' }}>
                  <View style={s.ok}>
                    <Ionicons name="checkmark" size={34} color="#fff" />
                  </View>

                  <Text style={[T.h2, { marginTop: 14 }]}>
                    Penghuni ditambahkan
                  </Text>

                  <Text
                    style={[
                      T.small,
                      { marginTop: 4, textAlign: 'center' },
                    ]}
                  >
                    Berikan data masuk ini kepada {hasil.nama}. Kata sandi
                    tidak ditampilkan lagi setelah jendela ini ditutup.
                  </Text>
                </View>

                <View style={s.kredensial}>
                  <Text style={T.small}>Email</Text>
                  <Text selectable style={T.h3}>
                    {hasil.email}
                  </Text>

                  <Text style={[T.small, { marginTop: 12 }]}>
                    Kata sandi
                  </Text>
                  <Text
                    selectable
                    style={[T.h3, { letterSpacing: 1 }]}
                  >
                    {hasil.password}
                  </Text>

                  <Text style={[T.small, { marginTop: 12 }]}>
                    Kamar
                  </Text>
                  <Text style={T.h3}>{hasil.kamar}</Text>
                </View>

                <Button
                  title="Bagikan data masuk"
                  icon="share-social"
                  onPress={bagikan}
                />

                <Button
                  title="Tambah penghuni lain"
                  icon="person-add"
                  variant="soft"
                  onPress={buka}
                  style={{ marginTop: 10 }}
                />

                <Button
                  title="Selesai"
                  variant="outline"
                  onPress={tutup}
                  style={{ marginTop: 10 }}
                />
              </ScrollView>
            ) : (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                <Text style={[T.h2, { marginBottom: 4 }]}>
                  Tambah penghuni
                </Text>

                <Text style={[T.small, { marginBottom: 18 }]}>
                  Akun dibuat langsung, penghuni tidak perlu verifikasi email.
                </Text>

                <Field
                  label="Nama lengkap"
                  icon="person-outline"
                  placeholder="Contoh: Rani Putri"
                  value={nama}
                  onChangeText={setNama}
                  autoCapitalize="words"
                />

                <Field
                  label="Nomor kamar"
                  icon="bed-outline"
                  placeholder="Contoh: A-03"
                  value={kamar}
                  onChangeText={setKamar}
                  autoCapitalize="characters"
                />

                <Field
                  label="Email"
                  icon="mail-outline"
                  placeholder="penghuni@email.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Field
                  label="Kata sandi awal"
                  icon="lock-closed-outline"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!lihat}
                  autoCapitalize="none"
                  autoCorrect={false}
                  right={
                    <View style={{ flexDirection: 'row', gap: 14 }}>
                      <Pressable
                        hitSlop={8}
                        onPress={() => setPassword(acak())}
                      >
                        <Ionicons
                          name="refresh"
                          size={19}
                          color={C.brandDark}
                        />
                      </Pressable>

                      <Pressable
                        hitSlop={8}
                        onPress={() => setLihat(!lihat)}
                      >
                        <Ionicons
                          name={lihat ? 'eye-off-outline' : 'eye-outline'}
                          size={19}
                          color={C.muted}
                        />
                      </Pressable>
                    </View>
                  }
                />

                <Button
                  title="Buat akun penghuni"
                  icon="person-add"
                  onPress={simpan}
                  loading={busy}
                />

                <Button
                  title="Batal"
                  variant="outline"
                  disabled={busy}
                  onPress={tutup}
                  style={{ marginTop: 10 }}
                />
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  h: {
    fontFamily: F.xbold,
    fontSize: 26,
    letterSpacing: -0.6,
    color: '#fff',
  },
  sub: {
    fontFamily: F.reg,
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: C.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarT: {
    fontFamily: F.xbold,
    fontSize: 16,
    color: C.brandDark,
  },
  kamar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: C.mint,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  kamarT: {
    fontFamily: F.bold,
    fontSize: 12,
    color: C.brandDark,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(8,30,28,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 22,
    paddingBottom: 32,
    width: '100%',
    maxWidth: 600,
    maxHeight: '92%',
    alignSelf: 'center',
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 3,
    backgroundColor: C.line,
    alignSelf: 'center',
    marginBottom: 18,
  },
  ok: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: C.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kredensial: {
    backgroundColor: C.bg,
    borderRadius: 16,
    padding: 16,
    marginVertical: 18,
  },
});
