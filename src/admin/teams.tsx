/**
 * Màn Team (SPECS 8.2): danh sách theo hệ ở patch đang làm; 4 slot, radio MAIN, ghi chú, thay thế.
 * Lưu qua RPC save_team (một transaction); team thuộc patch đã publish được fork sang nháp trước.
 */
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ElementCrest } from '@/components/ElementCrest';
import { Skeleton } from '@/components/feedback';
import { withReason } from '@/lib/supabase';
import { cn } from '@/lib/cn';
import { ensureWritable, lookupName, newRowPatch, removePatched, useCharacterRows, useInvalidateAdmin, useLookups, useWorkingPatch, type PatchedRow } from './data';
import { Check, cleanI18n, errorText, Field, I18nInput, Input, Notice, PageHeader, Panel, SaveBar, Select, SmallBtn, sb, slugify, useA, type I18n } from './ui';

interface TeamRow extends PatchedRow {
  slug: string;
  name: I18n;
  element_id: number;
  is_f2p: boolean;
  note: I18n | null;
  swaps: I18n | null;
  ord: number;
  updated_at: string;
}
interface MemberRow { team_id: number; slot: number; character_id: number | null; is_main: boolean; note: I18n | null }

export function TeamsScreen() {
  const { a, lang } = useA();
  const wp = useWorkingPatch();
  const { data: lk } = useLookups();
  const { data: chars } = useCharacterRows();
  const invalidate = useInvalidateAdmin();
  const teams = useQuery({
    queryKey: ['admin', 'teams'],
    queryFn: async () => {
      const [t, m] = await Promise.all([sb.from('teams').select('*').order('ord'), sb.from('team_members').select('*')]);
      const err = t.error ?? m.error;
      if (err) throw err;
      return { teams: t.data as TeamRow[], members: m.data as MemberRow[] };
    },
  });
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  const [element, setElement] = useState<number | ''>('');
  const [err, setErr] = useState<string | null>(null);

  const rows = (teams.data?.teams ?? []).filter((t) => wp.visibleAt(t) && (!element || t.element_id === element));
  const grouped = useMemo(() => {
    const map = new Map<number, TeamRow[]>();
    rows.forEach((t) => map.set(t.element_id, [...(map.get(t.element_id) ?? []), t]));
    return [...map.entries()].sort((x, y) => (lk?.elements.find((e) => e.id === x[0])?.sort ?? 0) - (lk?.elements.find((e) => e.id === y[0])?.sort ?? 0));
  }, [rows, lk]);

  const refresh = () => {
    void teams.refetch();
    invalidate('teams');
  };

  const remove = async (t: TeamRow) => {
    if (!window.confirm(a(`Xoá team "${t.name.vi}" khỏi patch đang làm?`, `Remove team "${t.name.vi}" from the working patch?`))) return;
    setErr(null);
    try {
      await withReason(a('xoá team', 'remove team'), () => removePatched('teams', t, wp.draft?.id ?? null, wp.isAdmin));
      refresh();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  if (editing != null) {
    const row = editing === 'new' ? null : (teams.data?.teams.find((t) => t.id === editing) ?? null);
    return (
      <TeamEditor
        key={String(editing)}
        row={row}
        members={(teams.data?.members ?? []).filter((m) => m.team_id === row?.id)}
        nextOrd={(rows.at(-1)?.ord ?? 0) + 1}
        onClose={() => setEditing(null)}
        onSaved={(id) => {
          refresh();
          setEditing(id);
        }}
      />
    );
  }

  return (
    <div>
      <PageHeader
        title="Team"
        sub={wp.working && <>{a('Patch đang làm', 'Working patch')}: <strong className="text-white">{wp.working.version}</strong></>}
        actions={<button type="button" className="btn btn-primary" disabled={!wp.canWrite} onClick={() => setEditing('new')}>{a('Thêm team', 'Add team')}</button>}
      />
      {!wp.canWrite && <div className="mb-3"><Notice kind="warn">{a('Chưa có patch nháp – chỉ admin sửa được.', 'No draft patch – only admins can edit.')}</Notice></div>}
      {err && <div className="mb-3"><Notice kind="error">{err}</Notice></div>}
      <div className="mb-4">
        <Select value={element} onChange={(e) => setElement(e.target.value ? Number(e.target.value) : '')} className="w-auto">
          <option value="">{a('Mọi hệ', 'All elements')}</option>
          {lk?.elements.map((el) => <option key={el.id} value={el.id}>{lookupName(el, lang)}</option>)}
        </Select>
      </div>
      {teams.isLoading && <Skeleton className="h-64" />}
      <div className="space-y-6">
        {grouped.map(([elId, list]) => {
          const el = lk?.elements.find((e) => e.id === elId);
          return (
            <section key={elId}>
              <h2 className="mb-2 flex items-center gap-2 text-[18px] text-white">
                <ElementCrest element={el?.slug ?? 'all'} color={el?.color ?? undefined} light={el?.color_light ?? undefined} size={22} />
                {lookupName(el, lang)}
              </h2>
              <div className="grid gap-3 lg:grid-cols-2">
                {list.map((t) => {
                  const ms = (teams.data?.members ?? []).filter((m) => m.team_id === t.id).sort((x, y) => x.slot - y.slot);
                  const noMain = !ms.some((m) => m.is_main);
                  return (
                    <div key={t.id} className="border border-[var(--line-soft)] bg-[var(--surface)] p-3">
                      <div className="flex items-start justify-between gap-2">
                        <button type="button" onClick={() => setEditing(t.id)} className="text-left">
                          <span className="font-display text-[19px] font-bold uppercase text-white hover:text-[var(--accent)]">{(lang === 'en' && t.name.en) || t.name.vi}</span>
                          {t.is_f2p && <span className="chip ml-2 text-[10px]">F2P</span>}
                        </button>
                        <div className="flex shrink-0">
                          <SmallBtn onClick={() => setEditing(t.id)}>{a('Sửa', 'Edit')}</SmallBtn>
                          <SmallBtn danger disabled={!wp.canWrite} onClick={() => void remove(t)}>{a('Xoá', 'Remove')}</SmallBtn>
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-4 gap-1.5 text-[12px]">
                        {[1, 2, 3, 4].map((slot) => {
                          const m = ms.find((x) => x.slot === slot);
                          const c = chars?.find((x) => x.id === m?.character_id);
                          return (
                            <div key={slot} className={cn('truncate px-2 py-1.5', m?.is_main ? 'bg-[var(--accent)] font-bold text-[var(--accent-ink)]' : 'bg-[var(--surface-2)] text-[var(--ink-soft)]')}>
                              {c?.name ?? a('Tự do', 'Free')}
                            </div>
                          );
                        })}
                      </div>
                      {noMain && <p className="mt-2 text-[12px] text-[#ffe3a0]">{a('Team chưa có MAIN', 'No MAIN in this team')}</p>}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
        {!teams.isLoading && rows.length === 0 && <p className="text-[var(--mute)]">{a('Chưa có team nào.', 'No teams yet.')}</p>}
      </div>
    </div>
  );
}

interface Slot { character_id: number | null; note: I18n | null }
interface TeamState { name: I18n; slug: string; element_id: number | null; is_f2p: boolean; note: I18n | null; swaps: I18n | null; slots: Slot[]; main: number }

function TeamEditor({ row, members, nextOrd, onClose, onSaved }: { row: TeamRow | null; members: MemberRow[]; nextOrd: number; onClose: () => void; onSaved: (id: number) => void }) {
  const { a, lang } = useA();
  const wp = useWorkingPatch();
  const { data: lk } = useLookups();
  const { data: chars } = useCharacterRows();
  const invalidate = useInvalidateAdmin();
  const initial = useMemo<TeamState>(
    () => ({
      name: row?.name ?? { vi: '' },
      slug: row?.slug ?? '',
      element_id: row?.element_id ?? null,
      is_f2p: row?.is_f2p ?? false,
      note: row?.note ?? null,
      swaps: row?.swaps ?? null,
      slots: [1, 2, 3, 4].map((s) => {
        const m = members.find((x) => x.slot === s);
        return { character_id: m?.character_id ?? null, note: m?.note ?? null };
      }),
      main: members.find((m) => m.is_main)?.slot ?? 1,
    }),
    [row, members],
  );
  const [st, setSt] = useState(initial);
  useEffect(() => setSt(initial), [initial]);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const dirty = JSON.stringify(st) !== JSON.stringify(initial);
  const chosen = st.slots.map((s) => s.character_id).filter((x): x is number => x != null);
  const dupe = new Set(chosen).size !== chosen.length;
  const valid = Boolean(st.name.vi.trim()) && st.element_id != null && !dupe && st.slots[st.main - 1]?.character_id != null;

  const save = async () => {
    setSaving(true);
    setErr(null);
    try {
      const result = await withReason(reason, async () => {
        const id = row ? await ensureWritable('teams', row, wp.draft?.id ?? null, wp.isAdmin) : null;
        const payload = {
          id,
          slug: st.slug.trim() || slugify(st.name.vi),
          name: cleanI18n(st.name),
          element_id: st.element_id,
          is_f2p: st.is_f2p,
          note: cleanI18n(st.note),
          swaps: cleanI18n(st.swaps),
          ...(row ? {} : { ord: nextOrd, valid_from_patch: newRowPatch(wp.draft?.id ?? null, wp.current?.id ?? null, wp.isAdmin) }),
          members: st.slots.map((s, i) => ({ slot: i + 1, character_id: s.character_id, is_main: st.main === i + 1, note: cleanI18n(s.note) })),
          expected_updated_at: row && id === row.id ? row.updated_at : null,
          reason: reason || null,
        };
        const { data, error } = await sb.rpc('save_team', { payload });
        if (error) throw error;
        return data as { id: number };
      });
      setReason('');
      invalidate('teams');
      onSaved(result.id);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const visibleChars = (chars ?? []).filter((c) => !c.is_hidden);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={() => (!dirty || window.confirm(a('Bỏ các thay đổi chưa lưu?', 'Discard unsaved changes?'))) && onClose()}>
          ← {a('Danh sách team', 'All teams')}
        </button>
        <h1 className="text-[26px] text-white">{st.name.vi || a('Team mới', 'New team')}</h1>
      </div>
      <Panel title={a('Thông tin', 'Info')}>
        <div className="grid gap-4 lg:grid-cols-[1fr_200px_200px]">
          <I18nInput label={a('Tên team', 'Team name')} required value={st.name} onChange={(v) => setSt({ ...st, name: v })} />
          <Field label="Slug">
            <Input value={st.slug} onChange={(e) => setSt({ ...st, slug: e.target.value })} placeholder={slugify(st.name.vi)} />
          </Field>
          <Field label={a('Hệ', 'Element')} error={st.element_id == null ? a('Chọn hệ', 'Pick an element') : undefined}>
            <Select value={st.element_id ?? ''} onChange={(e) => setSt({ ...st, element_id: e.target.value ? Number(e.target.value) : null })}>
              <option value="">–</option>
              {lk?.elements.map((el) => <option key={el.id} value={el.id}>{lookupName(el, lang)}</option>)}
            </Select>
          </Field>
        </div>
        <div className="mt-3">
          <Check checked={st.is_f2p} onChange={(v) => setSt({ ...st, is_f2p: v })} label={a('Team F2P', 'F2P team')} />
        </div>
      </Panel>

      <Panel title={a('Đội hình (4 slot)', 'Lineup (4 slots)')}>
        {dupe && <div className="mb-3"><Notice kind="error">{a('Một nhân vật bị chọn hai lần.', 'A character is used twice.')}</Notice></div>}
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {st.slots.map((s, i) => (
            <div key={i} className={cn('border p-3', st.main === i + 1 ? 'border-[var(--accent)] bg-[var(--surface-2)]' : 'border-[var(--line-soft)]')}>
              <div className="mb-2 flex items-center justify-between">
                <span className="label">Slot {i + 1}</span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] font-bold text-[var(--accent)]">
                  <input type="radio" name="main" className="accent-[var(--accent)]" checked={st.main === i + 1} onChange={() => setSt({ ...st, main: i + 1 })} />
                  MAIN
                </label>
              </div>
              <Select
                value={s.character_id ?? ''}
                onChange={(e) => setSt({ ...st, slots: st.slots.map((x, j) => (j === i ? { ...x, character_id: e.target.value ? Number(e.target.value) : null } : x)) })}
              >
                <option value="">{a('Slot tự do', 'Free slot')}</option>
                {visibleChars.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </Select>
              <Input
                className="mt-2 h-9"
                value={s.note?.vi ?? ''}
                placeholder={a('Ghi chú slot', 'Slot note')}
                onChange={(e) => setSt({ ...st, slots: st.slots.map((x, j) => (j === i ? { ...x, note: { vi: e.target.value, en: x.note?.en } } : x)) })}
              />
            </div>
          ))}
        </div>
        {st.slots[st.main - 1]?.character_id == null && <p className="mt-2 text-[12px] text-[#ffe3a0]">{a('Slot MAIN phải có nhân vật.', 'The MAIN slot needs a character.')}</p>}
      </Panel>

      <Panel title={a('Ghi chú', 'Notes')}>
        <div className="space-y-4">
          <I18nInput label={a('Cách chơi / ghi chú', 'How to play / notes')} multiline value={st.note} onChange={(v) => setSt({ ...st, note: v })} />
          <I18nInput label={a('Thay thế', 'Swaps')} multiline value={st.swaps} onChange={(v) => setSt({ ...st, swaps: v })} />
        </div>
      </Panel>

      <SaveBar
        dirty={dirty || !row}
        saving={saving}
        canSave={valid && wp.canWrite}
        error={err}
        reason={reason}
        onReason={setReason}
        onSave={() => void save()}
        onReset={row ? () => setSt(initial) : undefined}
      />
    </div>
  );
}
