import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/db';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** false khi chưa điền .env.local – App hiện hướng dẫn thay vì lỗi trắng trang. */
export const isSupabaseConfigured = Boolean(url && anonKey);

// Lý do thay đổi cho audit log (SPECS 5.6): gắn header x-change-reason vào mọi request
// phát sinh trong withReason(). Header HTTP chỉ nhận ASCII → encodeURIComponent; DB tự giải mã.
let currentReason: string | null = null;

const fetchWithReason: typeof fetch = (input, init) => {
  if (!currentReason) return fetch(input, init);
  const headers = new Headers(init?.headers);
  headers.set('x-change-reason', encodeURIComponent(currentReason));
  return fetch(input, { ...init, headers });
};

export const supabase = createClient<Database>(url || 'http://127.0.0.1:54321', anonKey || 'missing-anon-key', {
  auth: {
    flowType: 'pkce', // trả ?code= nên chạy được với HashRouter
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
  },
  global: { fetch: fetchWithReason },
});

/**
 * Chạy các thao tác ghi kèm "Lý do thay đổi".
 *   await withReason('patch 1.1.0 nerf Counter', () => supabase.rpc('save_build', { payload }))
 */
export async function withReason<T>(reason: string | null | undefined, fn: () => PromiseLike<T>): Promise<T> {
  currentReason = reason?.trim() || null;
  try {
    return await fn();
  } finally {
    currentReason = null;
  }
}
