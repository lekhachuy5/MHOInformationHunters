/**
 * Lịch sử (SPECS 8.2 / 8.3): timeline toàn site hoặc theo nhân vật; lọc theo bảng / người / patch / ngày;
 * gom theo lần lưu (tx_id); mở một dòng → diff trước/sau; admin hoàn tác một thay đổi hoặc cả lần lưu.
 */
import { Fragment, useMemo, useState } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAuth } from '@/app/AuthProvider';
import { Skeleton } from '@/components/feedback';
import { cn } from '@/lib/cn';
import { useCharacterRows, useInvalidateAdmin, useWorkingPatch } from './data';
import { errorText, Field, Input, Notice, PageHeader, Select, SmallBtn, sb, useA } from './ui';

interface LogRow {
  id: number;
  at: string;
  actor_name: string | null;
  table_name: string;
  row_key: Record<string, unknown>;
  action: 'INSERT' | 'UPDATE' | 'DELETE';
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  changed_fields: string[] | null;
  character_id: number | null;
  patch_id: number | null;
  patch_version: string | null;
  reason: string | null;
  tx_id: number;
}

const TABLES = [
  'characters', 'character_tiers', 'kit_entries', 'builds', 'build_skills', 'build_armor', 'build_visages', 'teams', 'team_members',
  'character_buddies', 'armor_skills', 'weapons', 'armor_pieces', 'visages', 'buddies', 'sources', 'game_patches', 'profiles',
  'elements', 'weapon_types', 'adv_classes', 'armor_slots', 'visage_slots', 'rarities', 'tiers', 'change_proposals', 'sync_runs',
];
const PAGE = 100;
const SKIP_FIELDS = new Set(['updated_at', 'updated_by', 'created_at', 'created_by']);

export function HistoryScreen() {
  const { a } = useA();
  return (
    <div>
      <PageHeader title={a('Lịch sử', 'History')} sub={a('Mọi thay đổi dữ liệu, gom theo lần lưu. Admin có thể hoàn tác.', 'Every data change, grouped by save. Admins can undo.')} />
      <HistoryList />
    </div>
  );
}

export function HistoryList({ characterId }: { characterId?: number }) {
  const { a, lang } = useA();
  const { isAdmin } = useAuth();
  const { patches } = useWorkingPatch();
  const { data: chars } = useCharacterRows();
  const invalidate = useInvalidateAdmin();
  const [table, setTable] = useState('');
  const [actor, setActor] = useState('');
  const [patch, setPatch] = useState<number | ''>('');
  const [character, setCharacter] = useState<number | ''>(characterId ?? '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const filters = { table, actor, patch, character, from, to };
  const q = useInfiniteQuery({
    queryKey: ['admin', 'history', filters],
    initialPageParam: null as number | null,
    getNextPageParam: (last: LogRow[]) => (last.length === PAGE ? last[last.length - 1]!.id : null),
    queryFn: async ({ pageParam }) => {
      let r = sb.from('audit_log').select('*').order('id', { ascending: false }).limit(PAGE);
      if (pageParam != null) r = r.lt('id', pageParam);
      if (table) r = r.eq('table_name', table);
      if (actor.trim()) r = r.ilike('actor_name', `%${actor.trim()}%`);
      if (patch) r = r.eq('patch_id', patch);
      if (character) r = r.eq('character_id', character);
      if (from) r = r.gte('at', `${from}T00:00:00`);
      if (to) r = r.lte('at', `${to}T23:59:59`);
      const { data, error } = await r;
      if (error) throw error;
      return data as LogRow[];
    },
  });

  const rows = useMemo(() => q.data?.pages.flat() ?? [], [q.data]);
  // Gom các dòng liền nhau cùng tx_id
  const groups = useMemo(() => {
    const out: { tx: number; rows: LogRow[] }[] = [];
    for (const r of rows) {
      const last = out[out.length - 1];
      if (last && last.tx === r.tx_id) last.rows.push(r);
      else out.push({ tx: r.tx_id, rows: [r] });
    }
    return out;
  }, [rows]);

  const fmt = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' });

  const revert = async (kind: 'one' | 'tx', id: number) => {
    const msg = kind === 'one' ? a(`Hoàn tác thay đổi #${id}?`, `Undo change #${id}?`) : a(`Hoàn tác cả lần lưu #${id}?`, `Undo the whole save #${id}?`);
    if (!window.confirm(msg)) return;
    setBusy(true);
    setErr(null);
    setNotice(null);
    const { error } = kind === 'one' ? await sb.rpc('revert_change', { p_log_id: id }) : await sb.rpc('revert_transaction', { p_tx_id: id });
    setBusy(false);
    if (error) return setErr(errorText(error));
    setNotice(a('Đã hoàn tác. Thao tác hoàn tác cũng được ghi vào lịch sử.', 'Undone. The undo itself is recorded in history.'));
    void q.refetch();
    invalidate('characters', 'tiers-all', 'builds', 'teams', 'library', 'kit', 'crud');
  };

  const labelOf = (r: LogRow) => {
    const d = r.new_data ?? r.old_data ?? {};
    const name = d.name as { vi?: string } | string | undefined;
    const text = typeof name === 'string' ? name : (name?.vi ?? (d.title as string | undefined) ?? (d.version as string | undefined) ?? (d.slug as string | undefined));
    return text ?? Object.values(r.row_key).join('/');
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Field label={a('Bảng', 'Table')}>
          <Select value={table} onChange={(e) => setTable(e.target.value)}>
            <option value="">{a('Tất cả', 'All')}</option>
            {TABLES.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
        </Field>
        {characterId == null && (
          <Field label={a('Nhân vật', 'Character')}>
            <Select value={character} onChange={(e) => setCharacter(e.target.value ? Number(e.target.value) : '')}>
              <option value="">{a('Tất cả', 'All')}</option>
              {chars?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </Select>
          </Field>
        )}
        <Field label={a('Người sửa', 'Author')}>
          <Input value={actor} onChange={(e) => setActor(e.target.value)} />
        </Field>
        <Field label="Patch">
          <Select value={patch} onChange={(e) => setPatch(e.target.value ? Number(e.target.value) : '')}>
            <option value="">{a('Tất cả', 'All')}</option>
            {patches.map((p) => <option key={p.id} value={p.id}>{p.version}</option>)}
          </Select>
        </Field>
        <Field label={a('Từ ngày', 'From')}>
          <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </Field>
        <Field label={a('Đến ngày', 'To')}>
          <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </Field>
      </div>

      {err && <Notice kind="error">{err}</Notice>}
      {notice && <Notice kind="success">{notice}</Notice>}
      {q.isLoading && <Skeleton className="h-64" />}
      {q.error && <Notice kind="error">{errorText(q.error)}</Notice>}

      <div className="overflow-x-auto border border-[var(--line-soft)] bg-[var(--surface)]">
        <table className="w-full text-left text-[13px]">
          <tbody>
            {groups.map((g) => (
              <Fragment key={`${g.tx}-${g.rows[0]!.id}`}>
                {g.rows.length > 1 && (
                  <tr className="border-b border-[var(--line-soft)] bg-[var(--surface-2)]">
                    <td colSpan={6} className="px-3 py-1.5 text-[12px] text-[var(--mute)]">
                      {a('Lần lưu', 'Save')} #{g.tx} · {g.rows.length} {a('thay đổi', 'changes')}
                      {g.rows[0]!.reason && <span className="ml-2 italic text-[var(--ink-soft)]">“{g.rows[0]!.reason}”</span>}
                      {isAdmin && (
                        <span className="float-right">
                          <SmallBtn disabled={busy} onClick={() => void revert('tx', g.tx)}>{a('Hoàn tác cả lần lưu', 'Undo whole save')}</SmallBtn>
                        </span>
                      )}
                    </td>
                  </tr>
                )}
                {g.rows.map((r) => (
                  <Fragment key={r.id}>
                    <tr
                      className={cn('cursor-pointer border-b border-[var(--line-soft)] hover:bg-[var(--surface-2)]', open === r.id && 'bg-[var(--surface-2)]')}
                      onClick={() => setOpen(open === r.id ? null : r.id)}
                    >
                      <td className="whitespace-nowrap px-3 py-2 tabular-nums text-[var(--mute)]">{fmt.format(new Date(r.at))}</td>
                      <td className="px-3 py-2">{r.actor_name ?? 'system'}</td>
                      <td className="whitespace-nowrap px-3 py-2">
                        <span className={cn('mr-1.5 inline-block w-14 text-[11px] font-bold', r.action === 'INSERT' ? 'text-[var(--good)]' : r.action === 'DELETE' ? 'text-[var(--bad)]' : 'text-[var(--accent)]')}>{r.action}</span>
                        <code className="text-[12px] text-[var(--ink-soft)]">{r.table_name}</code>
                      </td>
                      <td className="max-w-[260px] truncate px-3 py-2 text-white">{labelOf(r)}</td>
                      <td className="px-3 py-2 text-[12px] text-[var(--mute)]">{r.action === 'UPDATE' ? (r.changed_fields ?? []).filter((f) => !SKIP_FIELDS.has(f)).join(', ') : ''}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-right text-[12px]">
                        {r.patch_version && <span className="chip mr-2 text-[10px]">{r.patch_version}</span>}
                        {g.rows.length === 1 && r.reason && <span className="italic text-[var(--ink-soft)]">“{r.reason}”</span>}
                      </td>
                    </tr>
                    {open === r.id && (
                      <tr className="border-b border-[var(--line-soft)] bg-[var(--bg)]">
                        <td colSpan={6} className="px-3 py-3">
                          <Diff row={r} />
                          {isAdmin && (
                            <div className="mt-3 flex gap-2">
                              <button type="button" className="btn" disabled={busy} onClick={() => void revert('one', r.id)}>
                                {a('Hoàn tác thay đổi này', 'Undo this change')}
                              </button>
                              {g.rows.length > 1 && (
                                <button type="button" className="btn" disabled={busy} onClick={() => void revert('tx', r.tx_id)}>
                                  {a('Hoàn tác cả lần lưu', 'Undo whole save')}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </Fragment>
            ))}
            {!q.isLoading && rows.length === 0 && (
              <tr><td className="px-3 py-8 text-center text-[var(--mute)]">{a('Không có thay đổi nào khớp bộ lọc.', 'No changes match these filters.')}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      {q.hasNextPage && (
        <button type="button" className="btn" disabled={q.isFetchingNextPage} onClick={() => void q.fetchNextPage()}>
          {q.isFetchingNextPage ? a('Đang tải…', 'Loading…') : a('Tải thêm', 'Load more')}
        </button>
      )}
    </div>
  );
}

const show = (v: unknown) => (v == null ? '∅' : typeof v === 'object' ? JSON.stringify(v, null, 1) : String(v));

function Diff({ row }: { row: LogRow }) {
  const { a } = useA();
  const fields =
    row.action === 'UPDATE'
      ? (row.changed_fields ?? []).filter((f) => !SKIP_FIELDS.has(f))
      : Object.keys(row.new_data ?? row.old_data ?? {}).filter((f) => !SKIP_FIELDS.has(f));
  return (
    <div className="grid gap-1 font-mono text-[12px]">
      <div className="grid grid-cols-[160px_1fr_1fr] gap-3 font-body text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--mute)]">
        <span>{a('Trường', 'Field')}</span>
        <span>{a('Trước', 'Before')}</span>
        <span>{a('Sau', 'After')}</span>
      </div>
      {fields.map((f) => (
        <div key={f} className="grid grid-cols-[160px_1fr_1fr] gap-3 border-t border-[var(--line-soft)] py-1">
          <span className="text-[var(--ink-soft)]">{f}</span>
          <pre className="whitespace-pre-wrap break-words text-[#ffb3c0]">{row.action === 'INSERT' ? '' : show(row.old_data?.[f])}</pre>
          <pre className="whitespace-pre-wrap break-words text-[#a8f0c6]">{row.action === 'DELETE' ? '' : show(row.new_data?.[f])}</pre>
        </div>
      ))}
    </div>
  );
}
