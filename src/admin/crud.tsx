/**
 * Bảng CRUD dùng chung cho Thư viện và Danh mục: tìm, thêm, sửa, xoá (chặn xoá khi đang dùng).
 * Trường cấu hình bằng FieldDef; khoá dạng "attributes.sync" đọc/ghi vào cột jsonb attributes.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Skeleton } from '@/components/feedback';
import { withReason } from '@/lib/supabase';
import { useAuth } from '@/app/AuthProvider';
import { lookupName, useLookups, type Lookups } from './data';
import { ImageUpload, removeImage, Thumb, type ImageMode } from './media';
import { Check, cleanI18n, errorText, Field, I18nInput, Input, Notice, Panel, Select, SmallBtn, Table, TextArea, sb, slugify, useA, type I18n } from './ui';

export type FieldKind = 'text' | 'number' | 'bool' | 'i18n' | 'i18nMulti' | 'date' | 'color' | 'lookup' | 'options' | 'image';

export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  lookup?: keyof Lookups;
  options?: { value: string; label: string }[];
  hint?: string;
  /** Hiện trong bảng danh sách */
  list?: boolean;
  /** kind 'image': thư mục trong bucket media + cách cắt ảnh */
  folder?: string;
  mode?: ImageMode;
}

export interface UsageCheck {
  table: string;
  column: string;
  label: string;
}

type Row = Record<string, unknown> & { id: number };

const getPath = (row: Record<string, unknown> | null, key: string): unknown => {
  if (!row) return undefined;
  if (!key.includes('.')) return row[key];
  const [a, b] = key.split('.') as [string, string];
  return (row[a] as Record<string, unknown> | undefined)?.[b];
};

export function CrudTable({ table, fields, nameKey = 'name', orderBy, usage = [], adminOnly = false, intro }: {
  table: string;
  fields: FieldDef[];
  nameKey?: string;
  orderBy?: string;
  usage?: UsageCheck[];
  adminOnly?: boolean;
  intro?: ReactNode;
}) {
  const { a, lang } = useA();
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { data: lk } = useLookups();
  const rows = useQuery({
    queryKey: ['admin', 'crud', table],
    queryFn: async () => {
      const { data, error } = await sb.from(table).select('*').order(orderBy ?? nameKey);
      if (error) throw error;
      return data as Row[];
    },
  });
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<Row | 'new' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const canWrite = !adminOnly || isAdmin;

  const list = useMemo(() => {
    const n = slugify(q);
    return (rows.data ?? []).filter((r) => !n || slugify(`${String(r[nameKey] ?? '')} ${String(r.slug ?? '')}`).includes(n));
  }, [rows.data, q, nameKey]);

  const refresh = () => {
    void rows.refetch();
    void qc.invalidateQueries({ queryKey: ['admin', 'library'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'lookups'] });
    void qc.invalidateQueries({ queryKey: ['media-index'] });
    void qc.invalidateQueries({ queryKey: ['admin', 'sync-sources'] }); // prompt "Kiểm tra cập nhật" thấy nguồn mới ngay
  };

  const remove = async (r: Row) => {
    setErr(null);
    // Kiểm tra nơi đang dùng trước khi xoá
    const used: string[] = [];
    for (const u of usage) {
      const { count, error } = await sb.from(u.table).select(u.column, { count: 'exact', head: true }).eq(u.column, r.id);
      if (error) return setErr(errorText(error));
      if (count) used.push(`${count} ${u.label}`);
    }
    if (used.length) return setErr(a(`Không xoá được "${String(r[nameKey])}": đang dùng ở ${used.join(', ')}.`, `Can't delete "${String(r[nameKey])}": used in ${used.join(', ')}.`));
    if (!window.confirm(a(`Xoá "${String(r[nameKey])}"? Không hoàn tác được từ màn này (xem Lịch sử).`, `Delete "${String(r[nameKey])}"? Undo only via History.`))) return;
    const { error } = await sb.from(table).delete().eq('id', r.id);
    if (error) return setErr(errorText(error));
    for (const f of fields) if (f.kind === 'image') void removeImage(getPath(r, f.key) as string | null);
    if (editing !== 'new' && editing?.id === r.id) setEditing(null);
    refresh();
  };

  const display = (f: FieldDef, r: Row): ReactNode => {
    const v = getPath(r, f.key);
    if (f.kind === 'image') return <Thumb path={v as string | null} />;
    if (v == null || v === '') return <span className="text-[var(--mute)]">–</span>;
    switch (f.kind) {
      case 'bool':
        return v ? '✓' : '';
      case 'i18n':
      case 'i18nMulti':
        return <span className="line-clamp-2 max-w-xs">{((lang === 'en' && (v as I18n).en) || (v as I18n).vi) ?? ''}</span>;
      case 'lookup':
        return lookupName(lk?.[f.lookup!].find((x) => x.id === v), lang);
      case 'color':
        return (
          <span className="inline-flex items-center gap-2">
            <span className="h-4 w-4" style={{ background: String(v) }} />
            <code className="text-[11px]">{String(v).slice(0, 28)}</code>
          </span>
        );
      default:
        return String(v);
    }
  };

  const listFields = fields.filter((f) => f.list);

  return (
    <div className="space-y-4">
      {intro}
      {editing && (
        <CrudEditor
          key={editing === 'new' ? 'new' : `${editing.id}`}
          table={table}
          fields={fields}
          nameKey={nameKey}
          row={editing === 'new' ? null : editing}
          canWrite={canWrite}
          onClose={() => setEditing(null)}
          onSaved={(r) => {
            refresh();
            setEditing(r);
          }}
        />
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={a('Tìm…', 'Search…')} className="max-w-xs" type="search" />
        <span className="text-[12px] text-[var(--mute)]">{list.length} / {rows.data?.length ?? 0}</span>
        <button type="button" className="btn btn-primary ml-auto" disabled={!canWrite} onClick={() => setEditing('new')}>
          {a('Thêm mới', 'Add new')}
        </button>
      </div>
      {err && <Notice kind="error">{err}</Notice>}
      {rows.isLoading ? (
        <Skeleton className="h-64" />
      ) : rows.error ? (
        <Notice kind="error">{errorText(rows.error)}</Notice>
      ) : (
        <Table head={[...listFields.map((f) => f.label), '']}>
          {list.slice(0, 300).map((r) => (
            <tr key={r.id} className={editing !== 'new' && editing?.id === r.id ? 'bg-[var(--surface-2)]' : undefined}>
              {listFields.map((f, i) => (
                <td key={f.key} className={i === 0 ? 'font-semibold text-white' : 'text-[var(--ink-soft)]'}>
                  {display(f, r)}
                </td>
              ))}
              <td className="whitespace-nowrap text-right">
                <SmallBtn onClick={() => setEditing(r)}>{a('Sửa', 'Edit')}</SmallBtn>
                {isAdmin && <SmallBtn danger onClick={() => void remove(r)}>{a('Xoá', 'Delete')}</SmallBtn>}
              </td>
            </tr>
          ))}
          {list.length === 0 && <tr><td colSpan={listFields.length + 1} className="py-6 text-center text-[var(--mute)]">–</td></tr>}
        </Table>
      )}
      {list.length > 300 && <p className="text-[12px] text-[var(--mute)]">{a('Chỉ hiện 300 dòng đầu – dùng ô tìm để lọc.', 'Showing the first 300 rows – use search to narrow.')}</p>}
    </div>
  );
}

function CrudEditor({ table, fields, nameKey, row, canWrite, onClose, onSaved }: {
  table: string;
  fields: FieldDef[];
  nameKey: string;
  row: Row | null;
  canWrite: boolean;
  onClose: () => void;
  onSaved: (r: Row) => void;
}) {
  const { a, lang } = useA();
  const { data: lk } = useLookups();
  const [values, setValues] = useState<Record<string, unknown>>(() => Object.fromEntries(fields.map((f) => [f.key, getPath(row, f.key) ?? (f.kind === 'bool' ? false : null)])));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = (k: string, v: unknown) => setValues((s) => ({ ...s, [k]: v }));

  const missing = fields.filter((f) => {
    if (!f.required) return false;
    const v = values[f.key];
    if (f.kind === 'i18n' || f.kind === 'i18nMulti') return !(v as I18n | null)?.vi?.trim();
    return v == null || v === '';
  });

  const save = async () => {
    setBusy(true);
    setErr(null);
    const out: Record<string, unknown> = {};
    const attrs: Record<string, unknown> = { ...((row?.attributes as Record<string, unknown>) ?? {}) };
    let hasAttrs = false;
    for (const f of fields) {
      let v = values[f.key];
      if (f.kind === 'i18n' || f.kind === 'i18nMulti') v = cleanI18n(v as I18n);
      else if (f.kind === 'number') v = v === '' || v == null ? null : Number(v);
      else if (typeof v === 'string') v = v.trim() === '' ? null : v.trim();
      if (f.key.startsWith('attributes.')) {
        hasAttrs = true;
        const k = f.key.slice('attributes.'.length);
        if (v == null || v === false) delete attrs[k];
        else attrs[k] = v;
      } else out[f.key] = v;
    }
    if (hasAttrs) out.attributes = attrs;
    if ('slug' in out && !out.slug) {
      const base = out[nameKey];
      out.slug = slugify(typeof base === 'string' ? base : ((base as I18n | null)?.vi ?? ''));
    }
    try {
      const res = await withReason(reason, async () => {
        if (row) {
          let q = sb.from(table).update(out).eq('id', row.id);
          if (typeof row.updated_at === 'string') q = q.eq('updated_at', row.updated_at);
          return await q.select('*');
        }
        return await sb.from(table).insert(out).select('*');
      });
      if (res.error) throw res.error;
      const saved = (res.data as Row[])[0];
      if (!saved) throw new Error(a('Đã có người sửa mục này sau khi bạn mở. Đóng và mở lại để xem bản mới.', 'Someone changed this item after you opened it. Close and reopen it.'));
      // Ảnh đã được thay / gỡ → xoá file cũ trong bucket
      for (const f of fields) {
        if (f.kind !== 'image') continue;
        const before = getPath(row, f.key) as string | null;
        if (before && before !== getPath(saved, f.key)) void removeImage(before);
      }
      setReason('');
      onSaved(saved);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title={row ? String(row[nameKey] ?? '') || a('Sửa', 'Edit') : a('Thêm mới', 'Add new')}
      actions={<SmallBtn onClick={onClose}>{a('Đóng', 'Close')}</SmallBtn>}
      className="border-[var(--accent)]/40"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f) => {
          const v = values[f.key];
          const label = (
            <>
              {f.label}
              {f.required && <span className="text-[var(--accent)]"> *</span>}
            </>
          );
          switch (f.kind) {
            case 'image': {
              const nm = (values.slug as string | null) || (values[nameKey] as string | null) || table;
              return (
                <div key={f.key} className="sm:col-span-2 lg:col-span-3">
                  <ImageUpload label={f.label} hint={f.hint} value={(v as string | null) ?? null} onChange={(p) => set(f.key, p)} folder={f.folder ?? table} name={nm} mode={f.mode ?? 'square'} disabled={!canWrite} />
                </div>
              );
            }
            case 'i18n':
            case 'i18nMulti':
              return (
                <div key={f.key} className="sm:col-span-2 lg:col-span-3">
                  <I18nInput label={f.label} required={f.required} hint={f.hint} multiline={f.kind === 'i18nMulti'} value={v as I18n | null} onChange={(x) => set(f.key, x)} />
                </div>
              );
            case 'bool':
              return (
                <div key={f.key} className="flex items-end">
                  <Check checked={Boolean(v)} onChange={(x) => set(f.key, x)} label={f.label} />
                </div>
              );
            case 'lookup':
              return (
                <Field key={f.key} label={label} hint={f.hint}>
                  <Select value={(v as number | null) ?? ''} onChange={(e) => set(f.key, e.target.value ? Number(e.target.value) : null)}>
                    <option value="">–</option>
                    {lk?.[f.lookup!].map((o) => <option key={o.id} value={o.id}>{lookupName(o, lang)}</option>)}
                  </Select>
                </Field>
              );
            case 'options':
              return (
                <Field key={f.key} label={label} hint={f.hint}>
                  <Select value={(v as string | null) ?? ''} onChange={(e) => set(f.key, e.target.value || null)}>
                    <option value="">–</option>
                    {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </Select>
                </Field>
              );
            case 'color':
              return (
                <Field key={f.key} label={label} hint={f.hint ?? a('Mã màu hoặc linear-gradient(...)', 'Hex color or linear-gradient(...)')}>
                  <div className="flex gap-2">
                    <span className="h-11 w-11 shrink-0 border border-[var(--line)]" style={{ background: (v as string) || 'transparent' }} />
                    <Input value={(v as string | null) ?? ''} onChange={(e) => set(f.key, e.target.value)} />
                  </div>
                </Field>
              );
            default:
              return (
                <Field key={f.key} label={label} hint={f.hint}>
                  {f.key === 'notes' ? (
                    <TextArea value={(v as string | null) ?? ''} onChange={(e) => set(f.key, e.target.value)} />
                  ) : (
                    <Input
                      type={f.kind === 'number' ? 'number' : f.kind === 'date' ? 'date' : 'text'}
                      step={f.kind === 'number' ? 'any' : undefined}
                      value={(v as string | number | null) ?? ''}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={f.key === 'slug' ? a('Để trống = tự tạo', 'Empty = auto') : undefined}
                    />
                  )}
                </Field>
              );
          }
        })}
      </div>
      {err && <div className="mt-3"><Notice kind="error">{err}</Notice></div>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder={a('Lý do thay đổi (tuỳ chọn)', 'Reason (optional)')} className="h-10 min-w-[200px] flex-1" />
        {missing.length > 0 && <span className="text-[12px] text-[#ffe3a0]">{a('Thiếu', 'Missing')}: {missing.map((f) => f.label).join(', ')}</span>}
        <button type="button" className="btn btn-primary" disabled={busy || !canWrite || missing.length > 0} onClick={() => void save()}>
          {busy ? a('Đang lưu…', 'Saving…') : a('Lưu', 'Save')}
        </button>
      </div>
    </Panel>
  );
}
