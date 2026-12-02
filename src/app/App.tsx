import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { motion } from 'motion/react';
import { AuthProvider } from './AuthProvider';
import { PatchProvider } from './PatchProvider';
import { TopBar } from '@/components/TopBar';
import { PatchBanner } from '@/components/PatchBanner';
import { Skeleton } from '@/components/feedback';
import { HomePage } from '@/features/home/HomePage';
import { CharacterPage } from '@/features/character/CharacterPage';
import { PatchPage } from '@/features/patch-notes/PatchPage';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useLang } from '@/lib/i18n';

// Admin tách chunk riêng, chỉ tải khi vào /admin (SPECS 8.1).
const AdminApp = lazy(() => import('@/admin/AdminApp'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, refetchOnWindowFocus: false, retry: 1 },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PatchProvider>
          <HashRouter>
            <Routes>
              <Route element={<PublicLayout />}>
                <Route index element={<HomePage />} />
                <Route path="c/:slug/:tab?" element={<CharacterPage />} />
                <Route path="patch/:version" element={<PatchPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route
                path="admin/*"
                element={
                  <Suspense fallback={<Skeleton className="m-8 h-64" />}>
                    <AdminApp />
                  </Suspense>
                }
              />
            </Routes>
          </HashRouter>
        </PatchProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

function PublicLayout() {
  const { t } = useLang();
  const location = useLocation();
  // Đổi trang: fade + trượt 8px, 280ms (SPECS 9.5). Đổi tab trong cùng nhân vật không chạy lại.
  const pageKey = location.pathname.split('/').slice(0, 3).join('/');
  // Sang trang/nhân vật khác thì cuộn lên đầu (đổi tab trong cùng nhân vật thì giữ vị trí).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageKey]);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar />
      <PatchBanner />
      {!isSupabaseConfigured && (
        <div className="mx-auto mt-6 max-w-page px-4">
          <div className="plate">
            <div className="plate-inner p-4 text-sm">
              <strong className="text-[var(--brass-light)]">{t('app.notConfigured')}.</strong>{' '}
              <span className="text-[var(--ink-soft)]">{t('app.notConfiguredHint')}</span>
            </div>
          </div>
        </div>
      )}
      <motion.main
        key={pageKey}
        className="flex-1"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      >
        <Outlet />
      </motion.main>
      <footer className="mt-16 border-t border-[var(--line)] bg-[var(--bar)]">
        <div className="mx-auto max-w-page px-4 py-6 text-xs text-[var(--mute)]">{t('app.footer')}</div>
      </footer>
    </div>
  );
}

function NotFound() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-page px-4 py-24 text-center">
      <h1 className="section-title">{t('app.notFound')}</h1>
      <Link to="/" className="btn mt-6 no-underline">
        {t('app.backHome')}
      </Link>
    </div>
  );
}
