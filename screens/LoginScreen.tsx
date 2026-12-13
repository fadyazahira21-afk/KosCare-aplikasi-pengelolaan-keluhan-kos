
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { Button, Field } from '../components/ui';
import { C, F, IconName, T } from '../theme';
import { Role } from '../types';

const PERAN: [Role, IconName, string][] = [
  ['penghuni', 'person', 'Penghuni'],
  ['pemilik', 'key', 'Pemilik kos'],
];

export default function LoginScreen() {
  const { signIn, authenticating } = useAuth();
  const insets = useSafeAreaInsets();

  const [role, setRole] = useState<Role>('penghuni');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [lihat, setLihat] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const masuk = async () => {
    if (!email.trim() || !pw) {
      setError('Isi email dan kata sandi dulu.');
      return;
    }

    setBusy(true);
    setError('');

    const err = await signIn(email.trim(), pw, role);

    if (err) {
      setError(err);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: C.deep }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={[s.top, { paddingTop: insets.top + 40 }]}>
          <View style={s.c1} />
          <View style={s.c2} />

          <View style={s.logo}>
            <Ionicons name="home" size={30} color={C.deep} />
            <View style={s.plus}>
              <Ionicons name="add" size={13} color="#fff" />
            </View>
          </View>

          <Text style={s.brand}>KosCare</Text>
          <Text style={s.tag}>
            Keluhan tercatat, perbaikan terpantau.
          </Text>
        </View>

        <View
          style={[
            s.sheet,
            { paddingBottom: insets.bottom + 28 },
          ]}
        >
          <View style={s.inner}>
            <Text style={T.h2}>Masuk ke akunmu</Text>

            <Text
              style={[
                T.small,
                { marginTop: 4, marginBottom: 22 },
              ]}
            >
              Pilih peranmu, lalu masukkan akun dari pengelola kos.
            </Text>

            <View style={s.roles}>
              {PERAN.map(([r, ic, lab]) => {
                const on = role === r;

                return (
                  <Pressable
                    key={r}
                    onPress={() => {
                      setRole(r);
                      setError('');
                    }}
                    style={[s.role, on && s.roleOn]}
                  >
                    <Ionicons
                      name={ic}
                      size={18}
                      color={on ? '#fff' : C.muted}
                    />

                    <Text
                      style={[
                        s.roleT,
                        on && { color: '#fff' },
                      ]}
                    >
                      {lab}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label="Alamat email"
              icon="mail-outline"
              placeholder="nama@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />

            <Field
              label="Kata sandi"
              icon="lock-closed-outline"
              placeholder="Masukkan kata sandi"
              secureTextEntry={!lihat}
              value={pw}
              onChangeText={setPw}
              onSubmitEditing={masuk}
              right={
                <Pressable
                  onPress={() => setLihat(!lihat)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={lihat ? 'eye-outline' : 'eye-off-outline'}
                    size={19}
                    color={C.muted}
                  />
                </Pressable>
              }
            />

            {error !== '' && (
              <View style={s.err}>
                <Ionicons
                  name="alert-circle"
                  size={17}
                  color={C.red}
                />
                <Text style={s.errT}>{error}</Text>
              </View>
            )}

            <Button
              title="Masuk"
              icon="log-in-outline"
              onPress={masuk}
              loading={busy || authenticating}
              style={{ marginTop: 4 }}
            />

            <View style={s.foot}>
              <Ionicons
                name="shield-checkmark"
                size={15}
                color={C.brand}
              />

              <Text style={T.small}>
                Akun dibuat oleh pengelola kos. Belum punya akun?
                Hubungi pengelola.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  top: {
    paddingHorizontal: 24,
    paddingBottom: 44,
    alignItems: 'center',
    overflow: 'hidden',
  },
  c1: {
    position: 'absolute',
    top: -70,
    right: -60,
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  c2: {
    position: 'absolute',
    bottom: -40,
    left: -50,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: 'rgba(18,165,148,0.2)',
  },
  logo: {
    width: 74,
    height: 74,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: C.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontFamily: F.xbold,
    fontSize: 36,
    letterSpacing: -1,
    color: '#fff',
    marginTop: 16,
  },
  tag: {
    fontFamily: F.reg,
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 4,
  },
  sheet: {
    flexGrow: 1,
    backgroundColor: C.white,
    borderTopLeftRadius: 34,
    borderTopRightRadius: 34,
    padding: 24,
    paddingTop: 30,
  },
  inner: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  roles: {
    flexDirection: 'row',
    backgroundColor: '#EAF1EF',
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
  },
  role: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
  },
  roleOn: {
    backgroundColor: C.deep,
  },
  roleT: {
    fontFamily: F.bold,
    fontSize: 13.5,
    color: C.muted,
  },
  err: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: C.redSoft,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  errT: {
    flex: 1,
    fontFamily: F.semi,
    fontSize: 12.5,
    color: C.red,
  },
  foot: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginTop: 22,
    paddingHorizontal: 4,
  },
});
