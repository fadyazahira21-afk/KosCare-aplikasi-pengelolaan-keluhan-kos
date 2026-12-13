
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Profile, Role } from '../types';

type AuthValue = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  authenticating: boolean;
  signIn: (
    email: string,
    password: string,
    role: Role
  ) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthValue>(null as unknown as AuthValue);

export const useAuth = () => useContext(Ctx);

// Mengambil profil pengguna dari Supabase
async function ambilProfil(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    console.error('Gagal mengambil profil:', error.message);
    return null;
  }

  return data as Profile | null;
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authenticating, setAuthenticating] = useState(false);

  // Memeriksa session saat aplikasi dibuka
  useEffect(() => {
    let aktif = true;

    const periksaSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!aktif) return;

      if (error) {
        console.error('Gagal memeriksa session:', error.message);
      }

      setSession(data.session);
      setReady(true);
    };

    periksaSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (aktif) {
        setSession(newSession);
      }
    });

    return () => {
      aktif = false;
      subscription.unsubscribe();
    };
  }, []);

  // Memuat profil berdasarkan session aktif
  useEffect(() => {
    let batal = false;

    const prosesProfil = async () => {
      if (!session) {
        setProfile(null);
        return;
      }

      const p = await ambilProfil(session.user.id);

      if (batal) return;

      if (!p) {
        console.log('DEBUG: PROFIL TIDAK DITEMUKAN');
        setProfile(null);
        await supabase.auth.signOut();
        return;
      }

      console.log('DEBUG: PROFIL DITEMUKAN:', p.role);
      setProfile(p);
    };

    prosesProfil();

    return () => {
      batal = true;
    };
  }, [session?.user.id]);

  // Login dan pemeriksaan role
  const signIn = async (
    email: string,
    password: string,
    role: Role
  ): Promise<string | null> => {
    setAuthenticating(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        return 'Email atau kata sandi salah.';
      }

      console.log('DEBUG: LOGIN BERHASIL:', data.user.id);

      const p = await ambilProfil(data.user.id);

      if (!p) {
        console.log('DEBUG: PROFIL LOGIN TIDAK DITEMUKAN');
        await supabase.auth.signOut();
        return 'Profil akun belum disiapkan oleh pengelola kos.';
      }

      console.log('DEBUG: ROLE AKUN:', p.role);
      console.log('DEBUG: ROLE PILIHAN:', role);

      if (p.role !== role) {
        await supabase.auth.signOut();

        return `Peran tidak sesuai. Akun ini terdaftar sebagai ${
          p.role === 'penghuni' ? 'Penghuni' : 'Pemilik Kos'
        }. Gunakan tombol masuk yang sesuai.`;
      }

      setProfile(p);
      return null;
    } catch (error) {
      console.error('Kesalahan login:', error);
      return 'Terjadi kesalahan saat login. Silakan coba lagi.';
    } finally {
      setAuthenticating(false);
    }
  };

  // Logout
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Gagal logout:', error.message);
    }

    setSession(null);
    setProfile(null);
  };

  return (
    <Ctx.Provider
      value={{
        ready,
        session,
        profile,
        authenticating,
        signIn,
        signOut,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}
