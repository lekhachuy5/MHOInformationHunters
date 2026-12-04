/**
 * Màn Người dùng (admin, SPECS 8.2): danh sách, mời qua email, đổi role, vô hiệu hoá.
 * Đổi role / vô hiệu hoá ghi thẳng bảng profiles (trigger chỉ cho admin).
 * Mời + xem email cần service role → Edge Function "invite-user".
 */
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth, type AppRole } from '@/app/AuthProvider';
import { Skeleton } from '@/components/feedback';
import { errorText, Field, Input, Notice, PageHeader, Panel, Select, SmallBtn, Table, sb, useA } from './ui';

interface ProfileRow {
  id: string;
  display_name: string | null;
  role: AppRole;
  is_disabled: boolean;
  created_at: string;
}

async function callInvite(body: Record<string, unknown>) {
  const { data, error } = await sb.functions.invoke('invite-user', { method: 'POST', body });
  if (error) {
    const ctx = (error as { context?: Response }).context;
    let msg: string | undefined;
    if (ctx && typeof ctx.json === 'function') {
      try {
        msg = ((await ctx.json()) as { error?: string }).error;
      } catch {
        /* không phải JSON */
      }
    }
    if (msg) throw new Error(msg);
    if ((error as { name?: string }).name === 'FunctionsFetchError' || ctx?.status === 404) {
      throw new Error('Chưa deploy Edge Function "invite-user": npx supabase functions deploy invite-user --use-api');
    }
    throw error;
  }
  return data;
}

export function UsersScreen() {
  const { a, lang } = useA();
  const { profile: me } = useAuth();
  const users = useQuery({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const { data, error } = await sb.from('profiles').select('id, display_name, role, is_disabled, created_at').order('created_at');
      if (error) throw error;
      return data as ProfileRow[];
    },
  });
  const emails = useQuery({
    queryKey: ['admin', 'user-emails'],
    retry: false,
    queryFn: async () => (await callInvite({ action: 'list' })) as { users: { id: string; email: string | null; last_sign_in_at: string | null }[] },
  });
  const [err, setErr] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AppRole>('editor');
  const [busy, setBusy] = useState(false);
  const [ok, setOk] = useState<string | null>(null);

  const update = async (u: ProfileRow, patch: Partial<ProfileRow>) => {
    if (u.id === me?.id && (patch.role && patch.role !== 'admin' || patch.is_disabled)) {
      if (!window.confirm(a('Bạn đang tự hạ quyền / vô hiệu hoá chính mình. Tiếp tục?', 'You are demoting / disabling yourself. Continue?'))) return;
    }
    setErr(null);
    const { error } = await sb.from('profiles').update(patch).eq('id', u.id);
    if (error) setErr(errorText(error));
    void users.refetch();
  };

  const invite = async () => {
    setBusy(true);
    setErr(null);
    setOk(null);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      await callInvite({ action: 'invite', email: email.trim(), role, redirectTo });
      setOk(a(`Đã gửi lời mời tới ${email.trim()}.`, `Invitation sent to ${email.trim()}.`));
      setEmail('');
      void users.refetch();
      void emails.refetch();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const fmt = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });
  const emailOf = (id: string) => emails.data?.users.find((u) => u.id === id);

  return (
    <div className="space-y-6">
      <PageHeader title={a('Người dùng', 'Users')} sub={a('Đăng ký công khai bị tắt – chỉ người được mời mới đăng nhập được.', 'Public sign-up is off – only invited people can sign in.')} />

      <Panel title={a('Mời người dùng', 'Invite a user')}>
        <div className="grid gap-4 sm:grid-cols-[1fr_180px_auto] sm:items-end">
          <Field label="Email">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ten@example.com" />
          </Field>
          <Field label={a('Quyền', 'Role')}>
            <Select value={role} onChange={(e) => setRole(e.target.value as AppRole)}>
              <option value="viewer">viewer</option>
              <option value="editor">editor</option>
              <option value="admin">admin</option>
            </Select>
          </Field>
          <button type="button" className="btn btn-primary" disabled={busy || !/^\S+@\S+\.\S+$/.test(email.trim())} onClick={() => void invite()}>
            {busy ? a('Đang gửi…', 'Sending…') : a('Gửi lời mời', 'Send invite')}
          </button>
        </div>
        <p className="mt-2 text-[12px] text-[var(--mute)]">
          {a('Supabase gửi email mời có link đăng nhập. Gói Free giới hạn vài email mỗi giờ.', 'Supabase emails an invite with a sign-in link. The Free plan allows only a few emails per hour.')}
        </p>
      </Panel>

      {err && <Notice kind="error">{err}</Notice>}
      {ok && <Notice kind="success">{ok}</Notice>}
      {emails.error && <Notice kind="warn">{a('Không lấy được email người dùng', 'Could not load user emails')}: {errorText(emails.error)}</Notice>}

      {users.isLoading ? (
        <Skeleton className="h-48" />
      ) : (
        <Table head={[a('Tên', 'Name'), 'Email', a('Quyền', 'Role'), a('Trạng thái', 'Status'), a('Đăng nhập gần nhất', 'Last sign-in'), '']}>
          {users.data?.map((u) => {
            const info = emailOf(u.id);
            return (
              <tr key={u.id} className={u.is_disabled ? 'opacity-55' : undefined}>
                <td className="font-semibold text-white">
                  {u.display_name ?? '–'}
                  {u.id === me?.id && <span className="chip ml-2 text-[10px]">{a('Bạn', 'You')}</span>}
                </td>
                <td className="text-[var(--ink-soft)]">{info?.email ?? '–'}</td>
                <td>
                  <Select className="h-9 w-32" value={u.role} onChange={(e) => void update(u, { role: e.target.value as AppRole })}>
                    <option value="viewer">viewer</option>
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </Select>
                </td>
                <td>{u.is_disabled ? <span className="text-[var(--bad)]">{a('Đã vô hiệu hoá', 'Disabled')}</span> : a('Hoạt động', 'Active')}</td>
                <td className="text-[var(--mute)]">{info?.last_sign_in_at ? fmt.format(new Date(info.last_sign_in_at)) : '–'}</td>
                <td className="text-right">
                  <SmallBtn danger={!u.is_disabled} onClick={() => void update(u, { is_disabled: !u.is_disabled })}>
                    {u.is_disabled ? a('Kích hoạt lại', 'Re-enable') : a('Vô hiệu hoá', 'Disable')}
                  </SmallBtn>
                </td>
              </tr>
            );
          })}
        </Table>
      )}
    </div>
  );
}
