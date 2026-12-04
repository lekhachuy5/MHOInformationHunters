/**
 * Edge Function: invite-user – màn Người dùng trong admin.
 *  - { action: 'list' }                         → id, email, lần đăng nhập gần nhất của mọi user
 *  - { action: 'invite', email, role, redirectTo } → gửi email mời (Supabase Auth) + đặt role
 * Chỉ admin gọi được (kiểm bằng JWT người gọi + RPC is_admin). Cần service role → không làm ở frontend.
 *
 * Deploy: npx supabase functions deploy invite-user --use-api  (không cần secret riêng)
 */
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage, x-change-reason',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Max-Age': '86400',
};

const ROLES = ['viewer', 'editor', 'admin'];

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

/** Khoá cũ (anon/service_role) hoặc khoá mới (publishable/secret) tuỳ dự án. */
function supabaseKey(legacy: string, named: string): string {
  const old = Deno.env.get(legacy);
  if (old) return old;
  try {
    const keys = JSON.parse(Deno.env.get(named) ?? '{}') as Record<string, string>;
    return keys.default ?? Object.values(keys)[0] ?? '';
  } catch {
    return '';
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'Chỉ nhận POST' }, 405);

  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const anonKey = supabaseKey('SUPABASE_ANON_KEY', 'SUPABASE_PUBLISHABLE_KEYS');
    const serviceKey = supabaseKey('SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_SECRET_KEYS');
    if (!anonKey || !serviceKey) return json({ error: 'Function không đọc được khoá Supabase' }, 500);

    const userClient = createClient(url, anonKey, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: isAdmin, error: roleErr } = await userClient.rpc('is_admin');
    if (roleErr || !isAdmin) return json({ error: 'Chỉ admin được quản lý người dùng' }, 403);

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const body = (await req.json().catch(() => ({}))) as { action?: string; email?: string; role?: string; redirectTo?: string };

    if (body.action === 'list') {
      const { data, error } = await admin.auth.admin.listUsers({ perPage: 1000 });
      if (error) throw error;
      return json({ users: data.users.map((u) => ({ id: u.id, email: u.email ?? null, last_sign_in_at: u.last_sign_in_at ?? null })) });
    }

    if (body.action === 'invite') {
      const email = (body.email ?? '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: 'Email không hợp lệ' }, 400);
      const role = ROLES.includes(body.role ?? '') ? body.role! : 'viewer';
      const { data, error } = await admin.auth.admin.inviteUserByEmail(email, body.redirectTo ? { redirectTo: body.redirectTo } : undefined);
      if (error) return json({ error: error.message }, 400);
      const uid = data.user?.id;
      if (uid && role !== 'viewer') {
        // Profile được trigger handle_new_user tạo khi có user mới; service role được đổi role.
        const { error: upErr } = await admin.from('profiles').update({ role }).eq('id', uid);
        if (upErr) return json({ error: `Đã mời nhưng chưa đặt được role: ${upErr.message}` }, 500);
      }
      return json({ ok: true, id: uid });
    }

    return json({ error: 'action phải là "list" hoặc "invite"' }, 400);
  } catch (err) {
    return json({ error: String((err as Error)?.message ?? err) }, 500);
  }
});
