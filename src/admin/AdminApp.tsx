/**
 * Khu quản trị /#/admin – lazy-load, cần đăng nhập + role editor trở lên (SPECS 8).
 * Màn hình: Dashboard, Đề xuất, Nhân vật (+ Build editor), Build, Team, Thư viện, Danh mục, Patch, Lịch sử, Người dùng.
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AFTER_LOGIN_KEY, useAuth } from '@/app/AuthProvider';
import { LangToggle } from '@/components/LangToggle';
import { ElementCrest } from '@/components/ElementCrest';
import { EmberField } from '@/components/EmberField';
import { Skeleton } from '@/components/feedback';
import { supabase } from '@/lib/supabase';
import { clearAuthRedirectError, takeAuthRedirectError } from '@/lib/authRedirect';
import { useLang } from '@/lib/i18n';
import { cn } from '@/lib/cn';
import { ProposalsScreen, SyncButton } from './sync';
import { CharacterEditor, CharactersScreen } from './characters';
import { BuildsScreen } from './builds';
import { TeamsScreen } from './teams';
import { LibraryScreen, LookupsScreen } from './library';
import { PatchesScreen } from './patches';
import { HistoryScreen } from './history';
import { UsersScreen } from './users';

const SCREENS = [
  { path: '', key: 'dashboard', admin: false },
  { path: 'proposals', key: 'proposals', admin: false },
  { path: 'characters', key: 'characters', admin: false },
  { path: 'builds', key: 'builds', admin: false },
  { path: 'teams', key: 'teams', admin: false },
  { path: 'library', key: 'library', admin: false },
  { path: 'lookups', key: 'lookups', admin: true },
  { path: 'patches', key: 'patches', admin: true },
  { path: 'history', key: 'history', admin: false },
  { path: 'users', key: 'users', admin: true },
] as const;

export default function AdminApp() {
  const { session, loading, isEditor } = useAuth();
  if (loading) return <Skeleton className="m-8 h-64" />;
  if (!session) return <LoginScreen />;
  if (!isEditor) return <NoAccess />;
  return <AdminShell />;
}

function redirectUrl() {
  // PKCE quay về base URL (không kèm hash); AuthProvider đưa người dùng lại /#/admin.
  return `${window.location.origin}${import.meta.env.BASE_URL}`;
}

const COOLDOWN = 60; // Supabase chỉ cho gửi lại link sau ~60 giây

function LoginScreen() {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(() => {
    const e = takeAuthRedirectError();
    if (!e) return null;
    return e.code === 'otp_expired' ? t('admin.linkExpired') : e.message;
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  const remember = () => {
    clearAuthRedirectError();
    try {
      localStorage.setItem(AFTER_LOGIN_KEY, '/admin');
    } catch {
      /* bỏ qua */
    }
  };

  const sendLink = async (e?: FormEvent) => {
    e?.preventDefault();
    // Chặn gửi trùng: đang gửi hoặc còn trong thời gian chờ thì bỏ qua (mỗi lần gửi làm link cũ mất hiệu lực).
    if (sending || cooldown > 0 || !email) return;
    setSending(true);
    setError(null);
    remember();
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: redirectUrl() },
    });
    setSending(false);
    if (err) {
      setError(err.message);
    } else {
      setSentTo(email);
      setCooldown(COOLDOWN);
    }
  };

  const github = async () => {
    remember();
    const { error: err } = await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: redirectUrl() } });
    if (err) setError(err.message);
  };

  const busy = sending || cooldown > 0;

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-4 py-10">
      <EmberField element="fire" color="#c9a25a" light="#ffb35c" className="absolute inset-0" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(600px 420px at 50% 35%, rgba(201,162,90,.14), transparent 70%)' }}
      />

      <div className="relative w-full max-w-[400px]">
        <div className="mb-[-34px] flex justify-center">
          <ElementCrest element="all" color="#c9a25a" light="#fff3dc" size={76} />
        </div>
        <div className="hud-frame border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] px-6 pb-6 pt-12 shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)] sm:px-8">
          <p className="text-center text-[13px] text-[var(--mute)]">{t('admin.welcome')}</p>
          <h1 className="text-metal mt-1 text-center font-display text-[32px] font-black uppercase leading-tight">
            {t('admin.signIn')}
          </h1>

          {sentTo ? (
            <div className="mt-6 space-y-3 text-center">
              <p className="text-[var(--ink-soft)]">{t('admin.linkSent', { email: sentTo })}</p>
              <p className="text-[13px] text-[var(--mute)]">{t('admin.checkMail')}</p>
              <button type="button" className="btn w-full" disabled={busy} onClick={() => void sendLink()}>
                {sending ? t('admin.sending') : cooldown > 0 ? t('admin.resendIn', { s: cooldown }) : t('admin.resend')}
              </button>
            </div>
          ) : (
            <form className="mt-6 space-y-3" onSubmit={(e) => void sendLink(e)}>
              <label className="block">
                <span className="text-[13px] font-semibold text-[var(--mute)]">{t('admin.email')}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cut cut-sm mt-1.5 h-12 w-full border border-[var(--line)] bg-[var(--surface-2)] px-3 text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                />
              </label>
              <button type="submit" className="btn btn-primary w-full disabled:cursor-wait disabled:opacity-70" disabled={busy}>
                {sending ? t('admin.sending') : t('admin.sendLink')}
              </button>
              <div className="flex items-center gap-3 py-1 text-[12px] text-[var(--mute)]">
                <span className="h-px flex-1 bg-[var(--line-soft)]" />
                <span>{t('admin.or')}</span>
                <span className="h-px flex-1 bg-[var(--line-soft)]" />
              </div>
              <button type="button" className="btn w-full" onClick={() => void github()}>
                {t('admin.github')}
              </button>
            </form>
          )}

          {error && (
            <p className="cut cut-sm mt-4 border border-[#7a2c22] bg-[#2a1310] px-3 py-2 text-[13px] text-[#ffb3a6]" role="alert">
              {error}
            </p>
          )}
          <p className="mt-5 text-center text-[12px] text-[var(--mute)]">{t('admin.inviteOnly')}</p>
        </div>
        <div className="mt-5 text-center">
          <Link to="/" className="text-sm">{t('app.backHome')}</Link>
        </div>
      </div>
    </div>
  );
}

function NoAccess() {
  const { t } = useLang();
  const { signOut, session } = useAuth();
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <h1 className="section-title">{t('admin.noAccess')}</h1>
        <p className="mt-2 text-[var(--ink-soft)]">{t('admin.noAccessHint')}</p>
        <p className="mt-1 text-sm text-[var(--mute)]">{session?.user.email}</p>
        <div className="mt-6 flex justify-center gap-2">
          <Link to="/" className="btn no-underline">{t('app.backHome')}</Link>
          <button type="button" className="btn" onClick={() => void signOut()}>{t('admin.signOut')}</button>
        </div>
      </div>
    </div>
  );
}

function AdminShell() {
  const { t } = useLang();
  const { profile, isAdmin, signOut } = useAuth();
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="border-b border-[var(--line)] bg-[var(--bar)] lg:min-h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 p-4">
          <Link to="/" className="font-display text-sm font-black uppercase tracking-widest no-underline">MHO · {t('admin.title')}</Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 lg:flex-col lg:overflow-visible">
          {SCREENS.filter((s) => !s.admin || isAdmin).map((s) => (
            <NavLink
              key={s.key}
              to={s.path ? `/admin/${s.path}` : '/admin'}
              end={!s.path}
              className={({ isActive }) =>
                cn(
                  'cut cut-sm flex min-h-[40px] shrink-0 items-center px-3 text-sm no-underline',
                  isActive ? 'bg-[var(--surface-2)] text-[var(--ink-strong)]' : 'text-[var(--mute)] hover:text-[var(--ink)]',
                )
              }
            >
              {t(`admin.${s.key}`)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 border-t border-[var(--line)] p-4 text-xs text-[var(--mute)]">
          <div className="flex-1">
            <div className="font-semibold text-[var(--ink)]">{profile?.display_name}</div>
            <div>{t('admin.role')}: {profile?.role}</div>
          </div>
          <LangToggle />
        </div>
        <div className="px-4 pb-4">
          <button type="button" className="btn w-full" onClick={() => void signOut()}>{t('admin.signOut')}</button>
        </div>
      </aside>
      <main className="min-w-0 p-4 sm:p-6">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="proposals" element={<ProposalsScreen />} />
          <Route path="characters" element={<CharactersScreen />} />
          <Route path="characters/:id" element={<CharacterEditor />} />
          <Route path="builds" element={<BuildsScreen />} />
          <Route path="teams" element={<TeamsScreen />} />
          <Route path="library" element={<LibraryScreen />} />
          <Route path="history" element={<HistoryScreen />} />
          <Route path="lookups" element={<AdminOnly><LookupsScreen /></AdminOnly>} />
          <Route path="patches" element={<AdminOnly><PatchesScreen /></AdminOnly>} />
          <Route path="users" element={<AdminOnly><UsersScreen /></AdminOnly>} />
        </Routes>
      </main>
    </div>
  );
}

function AdminOnly({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const { isAdmin } = useAuth();
  if (isAdmin) return <>{children}</>;
  return (
    <div>
      <h1 className="section-title">{t('admin.noAccess')}</h1>
      <p className="mt-2 text-[var(--mute)]">{t('admin.adminOnly')}</p>
    </div>
  );
}

interface AuditRow {
  id: number;
  at: string;
  actor_name: string | null;
  table_name: string;
  action: string;
  changed_fields: string[] | null;
  reason: string | null;
  patch_version: string | null;
}

function Dashboard() {
  const { t, lang } = useLang();
  const patches = useQuery({
    queryKey: ['admin', 'patches'],
    queryFn: async () => {
      const { data, error } = await supabase.from('game_patches').select('id, version, status, ord').order('ord', { ascending: false });
      if (error) throw error;
      return data as { id: number; version: string; status: string; ord: number }[];
    },
  });
  const recent = useQuery({
    queryKey: ['admin', 'recent'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('audit_log')
        .select('id, at, actor_name, table_name, action, changed_fields, reason, patch_version')
        .order('id', { ascending: false })
        .limit(20);
      if (error) throw error;
      return data as AuditRow[];
    },
  });
  const missingEn = useQuery({
    queryKey: ['admin', 'missing-en'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('characters')
        .select('id', { count: 'exact', head: true })
        .is('summary->>en', null);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const current = patches.data?.find((p) => p.status === 'published');
  const draft = patches.data?.find((p) => p.status === 'draft');
  const fmt = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });

  return (
    <div className="space-y-6">
      <h1 className="section-title">{t('admin.dashboard')}</h1>
      <SyncButton />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t('admin.currentPatch')} value={current?.version ?? '–'} />
        <Stat label={t('admin.draftPatch')} value={draft?.version ?? t('admin.noDraft')} />
        <Stat label={t('admin.warnings')} value={missingEn.data != null ? t('admin.missingEn', { count: missingEn.data }) : '…'} />
      </div>
      <section>
        <h2 className="section-title mb-3 text-lg">{t('admin.recentChanges')}</h2>
        <div className="plate">
          <div className="plate-inner overflow-x-auto">
            <table className="w-full text-left text-sm">
              <tbody>
                {recent.data?.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--line-soft)] last:border-0">
                    <td className="whitespace-nowrap px-3 py-2 tabular-nums text-[var(--mute)]">{fmt.format(new Date(r.at))}</td>
                    <td className="px-3 py-2">{r.actor_name ?? 'system'}</td>
                    <td className="px-3 py-2 font-mono text-xs">{r.action} {r.table_name}</td>
                    <td className="px-3 py-2 text-xs text-[var(--mute)]">{r.changed_fields?.join(', ')}</td>
                    <td className="px-3 py-2 text-xs">{r.patch_version}</td>
                    <td className="px-3 py-2 text-xs italic text-[var(--ink-soft)]">{r.reason}</td>
                  </tr>
                ))}
                {recent.data?.length === 0 && (
                  <tr><td className="px-3 py-6 text-center text-[var(--mute)]">–</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="plate">
      <div className="plate-inner p-4">
        <div className="label">{label}</div>
        <div className="mt-1 font-display text-xl font-bold text-[var(--ink-strong)]">{value}</div>
      </div>
    </div>
  );
}
