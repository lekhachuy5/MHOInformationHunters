/**
 * Khu quản trị /#/admin – lazy-load, cần đăng nhập + role editor trở lên (SPECS 8).
 * Giai đoạn này: đăng nhập, chặn quyền, Dashboard. Các màn hình còn lại có khung điều hướng sẵn.
 */
import { useState, type FormEvent } from 'react';
import { Link, NavLink, Route, Routes } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AFTER_LOGIN_KEY, useAuth } from '@/app/AuthProvider';
import { LangToggle } from '@/components/LangToggle';
import { Skeleton } from '@/components/feedback';
import { supabase } from '@/lib/supabase';
import { useLang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const SCREENS = [
  { path: '', key: 'dashboard', admin: false },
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

function LoginScreen() {
  const { t } = useLang();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remember = () => {
    try {
      localStorage.setItem(AFTER_LOGIN_KEY, '/admin');
    } catch {
      /* bỏ qua */
    }
  };

  const sendLink = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    remember();
    const { error: err } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: redirectUrl() },
    });
    if (err) setError(err.message);
    else setSent(true);
  };

  const github = async () => {
    remember();
    const { error: err } = await supabase.auth.signInWithOAuth({ provider: 'github', options: { redirectTo: redirectUrl() } });
    if (err) setError(err.message);
  };

  return (
    <div className="grid min-h-dvh place-items-center px-4">
      <div className="plate w-full max-w-sm">
        <div className="plate-inner p-6">
          <h1 className="section-title">{t('admin.signIn')}</h1>
          <p className="mt-1 text-sm text-[var(--mute)]">{t('admin.inviteOnly')}</p>
          {sent ? (
            <p className="mt-6 text-[var(--ink-soft)]">{t('admin.linkSent', { email })}</p>
          ) : (
            <form className="mt-6 space-y-3" onSubmit={(e) => void sendLink(e)}>
              <label className="block">
                <span className="label">{t('admin.email')}</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cut cut-sm mt-1 h-11 w-full border border-[var(--line)] bg-[var(--surface-2)] px-3 text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
                />
              </label>
              <button type="submit" className="btn btn-primary w-full">{t('admin.sendLink')}</button>
              <button type="button" className="btn w-full" onClick={() => void github()}>{t('admin.github')}</button>
            </form>
          )}
          {error && <p className="mt-3 text-sm text-[#ff8a7a]">{error}</p>}
          <Link to="/" className="mt-6 inline-block text-sm">← {t('app.backHome')}</Link>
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
              end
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
          {SCREENS.filter((s) => s.path).map((s) => (
            <Route key={s.key} path={s.path} element={<ComingSoon title={t(`admin.${s.key}`)} />} />
          ))}
        </Routes>
      </main>
    </div>
  );
}

function ComingSoon({ title }: { title: string }) {
  const { t } = useLang();
  return (
    <div>
      <h1 className="section-title">{title}</h1>
      <p className="mt-2 text-[var(--mute)]">{t('admin.comingSoon')}</p>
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
