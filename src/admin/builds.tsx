/**
 * Build editor (SPECS 8.2): thêm/xoá/sắp thứ tự; vũ khí (+ tạo mới); skill + level 1–max hoặc "set";
 * 5 ô giáp lọc theo slot; 3 ô visage; cờ suy luận; nguồn. Lưu qua RPC save_build (một transaction).
 * Bản ghi thuộc patch đã publish được fork sang patch nháp trước khi sửa.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ElementCrest } from '@/components/ElementCrest';
import { Skeleton } from '@/components/feedback';
import { withReason } from '@/lib/supabase';
import { cn } from '@/lib/cn';
import {
  ensureWritable,
  lookupName,
  newRowPatch,
  removePatched,
  useCharacterRows,
  useInvalidateAdmin,
  useLibrary,
  useLookups,
  useWorkingPatch,
  type CharacterRow,
  type PatchedRow,
} from './data';
import {
  Check,
  cleanI18n,
  errorText,
  Field,
  I18nInput,
  Input,
  Notice,
  PageHeader,
  Panel,
  Picker,
  SaveBar,
  Select,
  SmallBtn,
  Table,
  sb,
  slugify,
  useA,
  type I18n,
} from './ui';

interface BuildRow extends PatchedRow {
  character_id: number;
  slug: string;
  ord: number;
  name: I18n;
  when_to_use: I18n | null;
  rationale: I18n | null;
  target: 'normal' | 'radiant';
  element_id: number | null;
  weapon_id: number | null;
  weapon_label: I18n | null;
  is_inferred: boolean;
  source_id: number | null;
  attributes: { weapon_alt?: I18n } & Record<string, unknown>;
  updated_at: string;
}
interface BuildSkillRow { build_id: number; skill_id: number; level: number | null; ord: number }
interface BuildArmorRow { build_id: number; slot_id: number; armor_piece_id: number | null }
interface BuildVisageRow { build_id: number; slot_id: number; visage_id: number; is_inferred: boolean }

function useBuildRows(characterId?: number) {
  return useQuery({
    queryKey: ['admin', 'builds', characterId ?? 'all'],
    queryFn: async () => {
      let q = sb.from('builds').select('*').order('ord');
      if (characterId) q = q.eq('character_id', characterId);
      const { data, error } = await q;
      if (error) throw error;
      return data as BuildRow[];
    },
  });
}

// ===========================================================================
// Tab Builds trong form nhân vật
// ===========================================================================
export function BuildsTab({ character }: { character: CharacterRow }) {
  const { a, lang } = useA();
  const [params, setParams] = useSearchParams();
  const wp = useWorkingPatch();
  const { data: lib } = useLibrary();
  const builds = useBuildRows(character.id);
  const invalidate = useInvalidateAdmin();
  const rows = (builds.data ?? []).filter((b) => wp.visibleAt(b));
  const editing = params.get('build'); // id | 'new' | null
  const [err, setErr] = useState<string | null>(null);

  const open = (v: string | null) => {
    const next = new URLSearchParams(params);
    if (v) next.set('build', v);
    else next.delete('build');
    setParams(next, { replace: true });
  };
  const refresh = () => {
    void builds.refetch();
    invalidate('builds');
  };

  const move = async (i: number, dir: -1 | 1) => {
    const x = rows[i];
    const y = rows[i + dir];
    if (!x || !y) return;
    setErr(null);
    try {
      await withReason(a('đổi thứ tự build', 'reorder builds'), async () => {
        const xi = await ensureWritable('builds', x, wp.draft?.id ?? null, wp.isAdmin);
        const yi = await ensureWritable('builds', y, wp.draft?.id ?? null, wp.isAdmin);
        const r1 = await sb.from('builds').update({ ord: y.ord === x.ord ? x.ord + dir : y.ord }).eq('id', xi);
        if (r1.error) throw r1.error;
        const r2 = await sb.from('builds').update({ ord: x.ord }).eq('id', yi);
        if (r2.error) throw r2.error;
      });
      refresh();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  const remove = async (b: BuildRow) => {
    if (!window.confirm(a(`Xoá build "${b.name.vi}" khỏi patch đang làm?`, `Remove build "${b.name.vi}" from the working patch?`))) return;
    setErr(null);
    try {
      await withReason(a('xoá build', 'remove build'), () => removePatched('builds', b, wp.draft?.id ?? null, wp.isAdmin));
      if (editing === String(b.id)) open(null);
      refresh();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  if (editing) {
    const row = editing === 'new' ? null : (builds.data?.find((b) => String(b.id) === editing) ?? null);
    if (editing !== 'new' && builds.isLoading) return <Skeleton className="h-96" />;
    return (
      <BuildEditor
        key={editing}
        character={character}
        row={row}
        nextOrd={(rows.at(-1)?.ord ?? 0) + 1}
        onClose={() => open(null)}
        onSaved={(id) => {
          refresh();
          open(String(id));
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {!wp.canWrite && <Notice kind="warn">{a('Chưa có patch nháp – chỉ admin sửa được.', 'No draft patch – only admins can edit.')}</Notice>}
      {err && <Notice kind="error">{err}</Notice>}
      <Table head={['#', a('Build', 'Build'), a('Mục tiêu', 'Target'), a('Vũ khí', 'Weapon'), 'Patch', '']}>
        {rows.map((b, i) => {
          const w = lib?.weapons.find((x) => x.id === b.weapon_id);
          const from = wp.patches.find((p) => p.id === b.valid_from_patch);
          return (
            <tr key={b.id}>
              <td className="w-10 tabular-nums text-[var(--mute)]">{i + 1}</td>
              <td>
                <button type="button" onClick={() => open(String(b.id))} className="text-left font-semibold text-white hover:text-[var(--accent)]">
                  {(lang === 'en' && b.name.en) || b.name.vi}
                </button>
                {b.is_inferred && <span className="chip ml-2 text-[10px]">{a('Suy luận', 'Inferred')}</span>}
              </td>
              <td>{b.target === 'radiant' ? 'vs Radiant' : a('Thường', 'Normal')}</td>
              <td className="text-[var(--ink-soft)]">{w?.name ?? b.weapon_label?.vi ?? '–'}</td>
              <td className="text-[12px] text-[var(--mute)]">{from?.version}{from?.status === 'draft' ? ` (${a('nháp', 'draft')})` : ''}</td>
              <td className="whitespace-nowrap text-right">
                <SmallBtn disabled={i === 0 || !wp.canWrite} onClick={() => void move(i, -1)} title={a('Lên', 'Up')}>↑</SmallBtn>
                <SmallBtn disabled={i === rows.length - 1 || !wp.canWrite} onClick={() => void move(i, 1)} title={a('Xuống', 'Down')}>↓</SmallBtn>
                <SmallBtn onClick={() => open(String(b.id))}>{a('Sửa', 'Edit')}</SmallBtn>
                <SmallBtn danger disabled={!wp.canWrite} onClick={() => void remove(b)}>{a('Xoá', 'Remove')}</SmallBtn>
              </td>
            </tr>
          );
        })}
        {!builds.isLoading && rows.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-[var(--mute)]">{a('Chưa có build nào ở patch này.', 'No builds at this patch.')}</td></tr>}
      </Table>
      <button type="button" className="btn btn-primary" disabled={!wp.canWrite} onClick={() => open('new')}>
        {a('Thêm build', 'Add build')}
      </button>
    </div>
  );
}

// ===========================================================================
// Build editor
// ===========================================================================
interface SkillLine { skill_id: number | null; level: number | null }
interface VisageSlotValue { visage_id: number | null; is_inferred: boolean }

interface EditorState {
  name: I18n;
  slug: string;
  target: 'normal' | 'radiant';
  element_id: number | null;
  weapon_id: number | null;
  weapon_label: I18n | null;
  weapon_alt: I18n | null;
  is_inferred: boolean;
  source_id: number | null;
  when_to_use: I18n | null;
  rationale: I18n | null;
  skills: SkillLine[];
  armor: Record<number, number | null>;
  visages: Record<number, VisageSlotValue>;
}

function BuildEditor({ character, row, nextOrd, onClose, onSaved }: {
  character: CharacterRow;
  row: BuildRow | null;
  nextOrd: number;
  onClose: () => void;
  onSaved: (id: number) => void;
}) {
  const { a, lang } = useA();
  const wp = useWorkingPatch();
  const { data: lk } = useLookups();
  const lib = useLibrary();
  const invalidate = useInvalidateAdmin();

  const children = useQuery({
    queryKey: ['admin', 'build-children', row?.id ?? 0, row?.updated_at ?? ''],
    enabled: Boolean(row),
    queryFn: async () => {
      const [s, ar, v] = await Promise.all([
        sb.from('build_skills').select('*').eq('build_id', row!.id).order('ord'),
        sb.from('build_armor').select('*').eq('build_id', row!.id),
        sb.from('build_visages').select('*').eq('build_id', row!.id),
      ]);
      const err = s.error ?? ar.error ?? v.error;
      if (err) throw err;
      return { skills: s.data as BuildSkillRow[], armor: ar.data as BuildArmorRow[], visages: v.data as BuildVisageRow[] };
    },
  });

  const initial = useMemo<EditorState | null>(() => {
    if (row && !children.data) return null;
    return {
      name: row?.name ?? { vi: '' },
      slug: row?.slug ?? '',
      target: row?.target ?? 'normal',
      element_id: row?.element_id ?? character.element_id ?? null,
      weapon_id: row?.weapon_id ?? null,
      weapon_label: row?.weapon_label ?? null,
      weapon_alt: row?.attributes?.weapon_alt ?? null,
      is_inferred: row?.is_inferred ?? false,
      source_id: row?.source_id ?? null,
      when_to_use: row?.when_to_use ?? null,
      rationale: row?.rationale ?? null,
      skills: (children.data?.skills ?? []).map((s) => ({ skill_id: s.skill_id, level: s.level })),
      armor: Object.fromEntries((children.data?.armor ?? []).map((x) => [x.slot_id, x.armor_piece_id])),
      visages: Object.fromEntries((children.data?.visages ?? []).map((x) => [x.slot_id, { visage_id: x.visage_id, is_inferred: x.is_inferred }])),
    };
  }, [row, children.data, character.element_id]);

  const [st, setSt] = useState<EditorState | null>(initial);
  useEffect(() => setSt(initial), [initial]);
  const [weaponType, setWeaponType] = useState<number | null>(character.weapon_type_id);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!st || !lk || !lib.data) return <Skeleton className="h-96" />;
  const L = lib.data;
  const set = <K extends keyof EditorState>(k: K, v: EditorState[K]) => setSt((s) => (s ? { ...s, [k]: v } : s));
  const dirty = JSON.stringify(st) !== JSON.stringify(initial);

  const weaponOptions = L.weapons
    .filter((w) => !weaponType || w.weapon_type_id === weaponType)
    .map((w) => ({ id: w.id, label: w.name, sub: lookupName(lk.elements.find((e) => e.id === w.element_id), lang) }));
  const weapon = L.weapons.find((w) => w.id === st.weapon_id);
  const coreMissing = st.skills.every((s) => !L.armor_skills.find((k) => k.id === s.skill_id)?.is_core);
  const duplicateSkill = new Set(st.skills.map((s) => s.skill_id)).size !== st.skills.length;
  const valid = Boolean(st.name.vi.trim()) && (st.weapon_id != null || Boolean(st.weapon_label?.vi?.trim())) && st.skills.every((s) => s.skill_id != null) && !duplicateSkill;

  // ---- tạo nhanh mục thư viện
  const createLib = async (table: 'weapons' | 'armor_pieces' | 'armor_skills', values: Record<string, unknown>) => {
    const { data, error } = await sb.from(table).insert(values).select('id').single();
    if (error) {
      setErr(errorText(error));
      return null;
    }
    await lib.refetch();
    return (data as { id: number }).id;
  };

  const save = async () => {
    setSaving(true);
    setErr(null);
    try {
      const result = await withReason(reason, async () => {
        const id = row ? await ensureWritable('builds', row, wp.draft?.id ?? null, wp.isAdmin) : null;
        const payload = {
          id,
          character_id: character.id,
          slug: st.slug.trim() || slugify(st.name.vi),
          ...(row ? {} : { ord: nextOrd, valid_from_patch: newRowPatch(wp.draft?.id ?? null, wp.current?.id ?? null, wp.isAdmin) }),
          name: cleanI18n(st.name),
          when_to_use: cleanI18n(st.when_to_use),
          rationale: cleanI18n(st.rationale),
          target: st.target,
          element_id: st.element_id,
          weapon_id: st.weapon_id,
          weapon_label: st.weapon_id ? null : cleanI18n(st.weapon_label),
          is_inferred: st.is_inferred,
          source_id: st.source_id,
          attributes: { ...(row?.attributes ?? {}), weapon_alt: cleanI18n(st.weapon_alt) ?? undefined },
          skills: st.skills.map((s, i) => ({ skill_id: s.skill_id, level: s.level, ord: i })),
          armor: Object.entries(st.armor)
            .filter(([, p]) => p != null)
            .map(([slot, p]) => ({ slot_id: Number(slot), armor_piece_id: p })),
          visages: Object.entries(st.visages)
            .filter(([, v]) => v.visage_id != null)
            .map(([slot, v]) => ({ slot_id: Number(slot), visage_id: v.visage_id, is_inferred: v.is_inferred })),
          // Chỉ kiểm tra xung đột khi sửa đúng bản ghi đã mở (bản vừa fork là bản mới)
          expected_updated_at: row && id === row.id ? row.updated_at : null,
          reason: reason || null,
        };
        const { data, error } = await sb.rpc('save_build', { payload });
        if (error) throw error;
        return data as { id: number };
      });
      setReason('');
      invalidate('builds', 'build-children');
      onSaved(result.id);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  const elementOf = (id: number | null) => lk.elements.find((e) => e.id === id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={() => (!dirty || window.confirm(a('Bỏ các thay đổi chưa lưu?', 'Discard unsaved changes?'))) && onClose()}>
          ← {a('Danh sách build', 'All builds')}
        </button>
        <h2 className="text-[24px] text-white">{st.name.vi || a('Build mới', 'New build')}</h2>
        {row && row.valid_from_patch !== wp.draft?.id && wp.draft && (
          <span className="text-[12px] text-[var(--mute)]">{a(`Build thuộc patch đã publish – khi lưu sẽ tạo bản sao trong nháp ${wp.draft.version}.`, `Published build – saving forks it into draft ${wp.draft.version}.`)}</span>
        )}
      </div>
      {!wp.canWrite && <Notice kind="warn">{a('Chưa có patch nháp – chỉ admin sửa được.', 'No draft patch – only admins can edit.')}</Notice>}

      <Panel title={a('Thông tin build', 'Build info')}>
        <div className="grid gap-4 lg:grid-cols-[1fr_200px]">
          <I18nInput label={a('Tên build', 'Build name')} required value={st.name} onChange={(v) => set('name', v)} />
          <Field label="Slug" hint={a('Để trống = tự tạo từ tên', 'Empty = from name')}>
            <Input value={st.slug} onChange={(e) => set('slug', e.target.value)} placeholder={slugify(st.name.vi)} />
          </Field>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label={a('Mục tiêu', 'Target')}>
            <Select value={st.target} onChange={(e) => set('target', e.target.value as 'normal' | 'radiant')}>
              <option value="normal">{a('Quái thường', 'Normal monsters')}</option>
              <option value="radiant">vs Radiant</option>
            </Select>
          </Field>
          <Field label={a('Hệ của build', 'Build element')}>
            <Select value={st.element_id ?? ''} onChange={(e) => set('element_id', e.target.value ? Number(e.target.value) : null)}>
              <option value="">–</option>
              {lk.elements.map((el) => <option key={el.id} value={el.id}>{lookupName(el, lang)}</option>)}
            </Select>
          </Field>
          <Field label={a('Nguồn', 'Source')}>
            <Picker value={st.source_id} onChange={(v) => set('source_id', v)} options={L.sources.map((s) => ({ id: s.id, label: s.title }))} />
          </Field>
          <div className="flex items-end">
            <Check checked={st.is_inferred} onChange={(v) => set('is_inferred', v)} label={a('Suy luận (chưa có nguồn chính thức)', 'Inferred (no official source)')} />
          </div>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <I18nInput label={a('Khi nào dùng', 'When to use')} multiline value={st.when_to_use} onChange={(v) => set('when_to_use', v)} />
          <I18nInput label={a('Lý do', 'Rationale')} multiline value={st.rationale} onChange={(v) => set('rationale', v)} />
        </div>
      </Panel>

      <Panel title={a('Vũ khí', 'Weapon')}>
        <div className="grid gap-4 sm:grid-cols-[180px_1fr]">
          <Field label={a('Loại vũ khí', 'Weapon type')}>
            <Select value={weaponType ?? ''} onChange={(e) => setWeaponType(e.target.value ? Number(e.target.value) : null)}>
              <option value="">{a('Tất cả', 'All')}</option>
              {lk.weapon_types.map((w) => <option key={w.id} value={w.id}>{lookupName(w, lang)}</option>)}
            </Select>
          </Field>
          <Field label={a('Vũ khí', 'Weapon')} hint={a('Gõ tên chưa có để tạo mới (cần chọn loại vũ khí)', 'Type a new name to create it (pick a weapon type first)')}>
            <Picker
              value={st.weapon_id}
              onChange={(v) => set('weapon_id', v)}
              options={weaponOptions}
              onCreate={
                weaponType
                  ? (name) => createLib('weapons', { name, slug: slugify(name), weapon_type_id: weaponType, element_id: st.element_id })
                  : undefined
              }
            />
          </Field>
        </div>
        {weapon && (
          <p className="mt-3 text-[13px] text-[var(--ink-soft)]">
            {[weapon.rank && `${a('Bậc', 'Rank')} ${weapon.rank}`, weapon.attack != null && `ATK ${weapon.attack}`, weapon.element_value != null && `${lookupName(elementOf(weapon.element_id), lang)} ${weapon.element_value}`, weapon.affinity != null && `Affinity ${weapon.affinity}%`]
              .filter(Boolean)
              .join(' / ') || a('Chưa có chỉ số – sửa ở màn Thư viện.', 'No stats yet – edit in Library.')}
          </p>
        )}
        {!st.weapon_id && (
          <div className="mt-4">
            <I18nInput label={a('Mô tả vũ khí (khi không chọn vũ khí cụ thể)', 'Weapon description (when no specific weapon)')} hint={a('Vd: "Vũ khí Lửa có Affinity cao nhất"', 'E.g. "Highest-affinity Fire weapon"')} value={st.weapon_label} onChange={(v) => set('weapon_label', v)} />
          </div>
        )}
        <div className="mt-4">
          <I18nInput label={a('Vũ khí thay thế', 'Alternatives')} value={st.weapon_alt} onChange={(v) => set('weapon_alt', v)} />
        </div>
      </Panel>

      <Panel
        title={a('Skill', 'Skills')}
        actions={
          <SmallBtn onClick={() => set('skills', [...st.skills, { skill_id: null, level: 1 }])}>+ {a('Thêm skill', 'Add skill')}</SmallBtn>
        }
      >
        {coreMissing && st.skills.length > 0 && <div className="mb-3"><Notice kind="warn">{a('Build chưa có skill lõi nào (is_core).', 'No core skill in this build.')}</Notice></div>}
        {duplicateSkill && <div className="mb-3"><Notice kind="error">{a('Một skill bị chọn hai lần.', 'A skill is selected twice.')}</Notice></div>}
        <div className="space-y-2">
          {st.skills.map((s, i) => {
            const skill = L.armor_skills.find((k) => k.id === s.skill_id);
            const max = skill?.max_level ?? 7;
            const update = (patch: Partial<SkillLine>) => set('skills', st.skills.map((x, j) => (j === i ? { ...x, ...patch } : x)));
            return (
              <div key={i} className="grid grid-cols-[1fr_110px_auto] items-center gap-2 sm:grid-cols-[1fr_140px_auto]">
                <Picker
                  value={s.skill_id}
                  allowClear={false}
                  onChange={(v) => {
                    const k = L.armor_skills.find((x) => x.id === v);
                    update({ skill_id: v, level: k?.is_set_skill ? null : (s.level ?? 1) });
                  }}
                  options={L.armor_skills.map((k) => ({ id: k.id, label: k.name, sub: k.is_core ? 'core' : k.is_set_skill ? 'set' : undefined }))}
                  onCreate={(name) => createLib('armor_skills', { name, slug: slugify(name), max_level: 7 })}
                />
                <Select value={s.level ?? 'set'} onChange={(e) => update({ level: e.target.value === 'set' ? null : Number(e.target.value) })}>
                  <option value="set">Set</option>
                  {Array.from({ length: max }, (_, n) => <option key={n + 1} value={n + 1}>Lv {n + 1}</option>)}
                </Select>
                <div className="flex">
                  <SmallBtn disabled={i === 0} onClick={() => { const arr = [...st.skills]; [arr[i - 1], arr[i]] = [arr[i]!, arr[i - 1]!]; set('skills', arr); }}>↑</SmallBtn>
                  <SmallBtn danger onClick={() => set('skills', st.skills.filter((_, j) => j !== i))}>×</SmallBtn>
                </div>
              </div>
            );
          })}
          {st.skills.length === 0 && <p className="text-[13px] text-[var(--mute)]">{a('Chưa có skill.', 'No skills yet.')}</p>}
        </div>
      </Panel>

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title={a('Giáp', 'Armor')}>
          <div className="space-y-3">
            {lk.armor_slots.map((slot) => (
              <Field key={slot.id} label={lookupName(slot, lang)}>
                <Picker
                  value={st.armor[slot.id] ?? null}
                  onChange={(v) => set('armor', { ...st.armor, [slot.id]: v })}
                  options={L.armor_pieces.filter((p) => p.slot_id === slot.id).map((p) => ({ id: p.id, label: p.name, sub: p.set_name ?? undefined }))}
                  onCreate={(name) => createLib('armor_pieces', { name, slug: slugify(name), slot_id: slot.id })}
                />
              </Field>
            ))}
          </div>
        </Panel>
        <Panel title="Visage">
          <div className="space-y-3">
            {lk.visage_slots.map((slot) => {
              const v = st.visages[slot.id] ?? { visage_id: null, is_inferred: false };
              return (
                <div key={slot.id} className="grid grid-cols-[1fr_auto] items-end gap-3">
                  <Field label={lookupName(slot, lang)}>
                    <Picker
                      value={v.visage_id}
                      onChange={(id) => set('visages', { ...st.visages, [slot.id]: { ...v, visage_id: id } })}
                      options={L.visages.filter((x) => x.slot_id === slot.id).map((x) => ({ id: x.id, label: x.name, sub: x.season ?? undefined }))}
                    />
                  </Field>
                  <Check checked={v.is_inferred} disabled={!v.visage_id} onChange={(c) => set('visages', { ...st.visages, [slot.id]: { ...v, is_inferred: c } })} label={a('Suy luận', 'Inferred')} />
                </div>
              );
            })}
            <p className="text-[12px] text-[var(--mute)]">{a('Visage mới tạo ở màn Thư viện.', 'Create new visages in Library.')}</p>
          </div>
        </Panel>
      </div>

      <SaveBar
        dirty={dirty || !row}
        saving={saving}
        canSave={valid && wp.canWrite}
        error={err}
        reason={reason}
        onReason={setReason}
        onSave={() => void save()}
        onReset={row ? () => setSt(initial) : undefined}
        extra={!valid && <span className="text-[12px] text-[#ffe3a0]">{a('Cần tên, vũ khí (hoặc mô tả vũ khí) và skill hợp lệ', 'Needs a name, a weapon (or description) and valid skills')}</span>}
      />
    </div>
  );
}

// ===========================================================================
// Màn Build: mọi build ở patch đang làm, có cảnh báo
// ===========================================================================
export function BuildsScreen() {
  const { a, lang } = useA();
  const wp = useWorkingPatch();
  const { data: lk } = useLookups();
  const { data: lib } = useLibrary();
  const { data: chars } = useCharacterRows();
  const builds = useBuildRows();
  const skills = useQuery({
    queryKey: ['admin', 'build-skills-all'],
    queryFn: async () => {
      const { data, error } = await sb.from('build_skills').select('build_id, skill_id');
      if (error) throw error;
      return data as { build_id: number; skill_id: number }[];
    },
  });
  const [onlyWarn, setOnlyWarn] = useState(false);
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const coreIds = new Set(lib?.armor_skills.filter((s) => s.is_core).map((s) => s.id));
    const n = slugify(q);
    return (builds.data ?? [])
      .filter((b) => wp.visibleAt(b))
      .map((b) => {
        const c = chars?.find((x) => x.id === b.character_id);
        const sk = (skills.data ?? []).filter((s) => s.build_id === b.id);
        const warn: string[] = [];
        if (sk.length === 0) warn.push(a('không có skill', 'no skills'));
        else if (!sk.some((s) => coreIds.has(s.skill_id))) warn.push(a('thiếu skill lõi', 'no core skill'));
        if (!b.name.en) warn.push(a('thiếu tên EN', 'missing EN name'));
        return { b, c, count: sk.length, warn };
      })
      .filter((r) => (!onlyWarn || r.warn.length) && (!n || slugify(`${r.c?.name ?? ''} ${r.b.name.vi}`).includes(n)))
      .sort((x, y) => (x.c?.sort ?? 0) - (y.c?.sort ?? 0) || (x.c?.name ?? '').localeCompare(y.c?.name ?? '') || x.b.ord - y.b.ord);
  }, [builds.data, chars, skills.data, lib, wp, onlyWarn, q, a]);

  return (
    <div>
      <PageHeader title="Build" sub={a('Mọi build ở patch đang làm. Bấm một build để sửa trong form nhân vật.', 'All builds at the working patch. Click one to edit it in the character form.')} />
      <div className="mb-4 flex flex-wrap items-center gap-4">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={a('Tìm nhân vật / build…', 'Search character / build…')} className="max-w-xs" type="search" />
        <Check checked={onlyWarn} onChange={setOnlyWarn} label={a('Chỉ build có cảnh báo', 'Only builds with warnings')} />
      </div>
      {builds.isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <Table head={[a('Nhân vật', 'Character'), 'Build', a('Mục tiêu', 'Target'), a('Vũ khí', 'Weapon'), 'Skill', a('Cảnh báo', 'Warnings')]}>
          {rows.map(({ b, c, count, warn }) => {
            const el = lk?.elements.find((e) => e.id === (b.element_id ?? c?.element_id));
            return (
              <tr key={b.id}>
                <td className="whitespace-nowrap">
                  <span className="inline-flex items-center gap-2">
                    <ElementCrest element={el?.slug ?? 'all'} color={el?.color ?? undefined} light={el?.color_light ?? undefined} size={20} />
                    {c?.name}
                  </span>
                </td>
                <td>
                  <Link to={`/admin/characters/${b.character_id}?tab=builds&build=${b.id}`} className="font-semibold text-white no-underline hover:text-[var(--accent)]">
                    {(lang === 'en' && b.name.en) || b.name.vi}
                  </Link>
                  {b.is_inferred && <span className="chip ml-2 text-[10px]">{a('Suy luận', 'Inferred')}</span>}
                </td>
                <td>{b.target === 'radiant' ? 'vs Radiant' : a('Thường', 'Normal')}</td>
                <td className="text-[var(--ink-soft)]">{lib?.weapons.find((w) => w.id === b.weapon_id)?.name ?? b.weapon_label?.vi ?? '–'}</td>
                <td className="tabular-nums">{count}</td>
                <td className={cn('text-[12px]', warn.length ? 'text-[#ffe3a0]' : 'text-[var(--mute)]')}>{warn.join(', ') || '–'}</td>
              </tr>
            );
          })}
          {rows.length === 0 && <tr><td colSpan={6} className="py-6 text-center text-[var(--mute)]">–</td></tr>}
        </Table>
      )}
    </div>
  );
}
