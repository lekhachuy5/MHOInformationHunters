import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export type AppRole = 'viewer' | 'editor' | 'admin';

export interface Profile {
  id: string;
  display_name: string | null;
  role: AppRole;
  is_disabled: boolean;
}

interface AuthContextValue {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isEditor: boolean;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Route cần quay lại sau khi đăng nhập (magic link / OAuth quay về base URL). */
export const AFTER_LOGIN_KEY = 'mho-after-login';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      if (!data.session) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      if (!next) {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // PKCE trả ?code=… trước dấu #; supabase-js đã đổi code lấy session → dọn URL và quay lại route cũ.
  useEffect(() => {
    if (!session) return;
    const url = new URL(window.location.href);
    if (url.searchParams.has('code')) {
      url.searchParams.delete('code');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    try {
      const back = localStorage.getItem(AFTER_LOGIN_KEY);
      if (back) {
        localStorage.removeItem(AFTER_LOGIN_KEY);
        window.location.hash = back;
      }
    } catch {
      /* bỏ qua */
    }
  }, [session]);

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    let active = true;
    setLoading(true);
    void supabase
      .from('profiles')
      .select('id, display_name, role, is_disabled')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!active) return;
        setProfile((data as Profile | null) ?? null);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.user.id]);

  const value = useMemo<AuthContextValue>(() => {
    const role = profile && !profile.is_disabled ? profile.role : 'viewer';
    return {
      session,
      profile,
      loading,
      isEditor: role === 'editor' || role === 'admin',
      isAdmin: role === 'admin',
      signOut: async () => {
        await supabase.auth.signOut();
      },
    };
  }, [session, profile, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth phải nằm trong <AuthProvider>');
  return ctx;
}
