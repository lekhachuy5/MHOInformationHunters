/**
 * Màn Nhân vật (SPECS 8.2): bảng lọc/tìm; tạo, nhân bản, ẩn; form theo tab
 * Thông tin · Tier theo patch · Kit · Builds · Buddy · Lịch sử.
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ElementCrest } from '@/components/ElementCrest';
import { TierBadge } from '@/components/badges';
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
  useTierRows,
  useWorkingPatch,
  type CharacterRow,
  type PatchedRow,
  type TierRow,
} from './data';
import { BuildsTab } from './builds';
import { HistoryList } from './history';
import { ImageUpload, removeImage, uploadMedia } from './media';
import { DEFAULT_DIM, DEFAULT_FADE, HeroBackdrop, HeroScrim } from '@/components/HeroBackdrop';
import { DEFAULT_FRAMES, mediaUrl, type Frame, type FrameVariant } from '@/lib/images';
import { CharacterArt } from '@/components/CharacterArt';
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
  Tabs,
  sb,
  slugify,
  useA,
  type I18n,
} from './ui';

// ===========================================================================
// Danh sách
// ===========================================================================
export function CharactersScreen() {
  const { a, lang } = useA();
  const navigate = useNavigate();
  const { data: rows, isLoading, error, refetch } = useCharacterRows();
  const { data: lk } = useLookups();
  const tiers = useTierRows();
  const wp = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const [q, setQ] = useState('');
  const [element, setElement] = useState<number | ''>('');
  const [busy, setBusy] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const tierOf = (cid: number) => {
    const row = tiers.data?.find((r) => r.character_id === cid && wp.visibleAt(r));
    return lk?.tiers.find((t) => t.id === row?.tier_id);
  };

  const list = useMemo(() => {
    const n = slugify(q);
    return (rows ?? []).filter((c) => (!n || slugify(c.name).includes(n) || c.slug.includes(n)) && (!element || c.element_id === element));
  }, [rows, q, element]);

  const toggleHidden = async (c: CharacterRow) => {
    setBusy(c.id);
    setActionError(null);
    const { error: err } = await sb.from('characters').update({ is_hidden: !c.is_hidden }).eq('id', c.id);
    setBusy(null);
    if (err) setActionError(errorText(err));
    else invalidate('characters');
  };

  const duplicate = async (c: CharacterRow) => {
    const name = window.prompt(a('Tên nhân vật mới (bản sao):', 'New character name (copy):'), `${c.name} (copy)`);
    if (!name) return;
    setBusy(c.id);
    setActionError(null);
    const { id: _id, updated_at: _u, ...rest } = c as CharacterRow & Record<string, unknown>;
    delete (rest as Record<string, unknown>).created_at;
    delete (rest as Record<string, unknown>).created_by;
    delete (rest as Record<string, unknown>).updated_by;
    const { data, error: err } = await sb
      .from('characters')
      .insert({ ...rest, name, slug: slugify(name), is_hidden: true, attributes: { ...c.attributes, banner: undefined } })
      .select('id')
      .single();
    setBusy(null);
    if (err) return setActionError(errorText(err));
    invalidate('characters');
    navigate(`/admin/characters/${(data as { id: number }).id}`);
  };

  return (
    <div>
      <PageHeader
        title={a('Nhân vật', 'Characters')}
        sub={wp.working && <>{a('Đang làm ở patch', 'Working on patch')} <strong className="text-white">{wp.working.version}</strong>{wp.draft ? ` (${a('nháp', 'draft')})` : ''}</>}
        actions={
          <Link to="/admin/characters/new" className="btn btn-primary">
            {a('Thêm nhân vật', 'Add character')}
          </Link>
        }
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={a('Tìm theo tên…', 'Search by name…')} className="max-w-xs" type="search" />
        <Select value={element} onChange={(e) => setElement(e.target.value ? Number(e.target.value) : '')} className="w-auto">
          <option value="">{a('Mọi hệ', 'All elements')}</option>
          {lk?.elements.map((el) => (
            <option key={el.id} value={el.id}>
              {lookupName(el, lang)}
            </option>
          ))}
        </Select>
      </div>
      {actionError && <div className="mb-3"><Notice kind="error">{actionError}</Notice></div>}
      {error ? (
        <Notice kind="error">
          {errorText(error)} <button className="underline" onClick={() => void refetch()}>{a('Thử lại', 'Retry')}</button>
        </Notice>
      ) : isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <Table head={['', a('Tên', 'Name'), 'Tier', a('Hệ', 'Element'), 'Class', a('Vũ khí', 'Weapon'), a('Độ hiếm', 'Rarity'), '']}>
          {list.map((c) => {
            const el = lk?.elements.find((e) => e.id === c.element_id);
            const tier = tierOf(c.id);
            return (
              <tr key={c.id} className={cn(c.is_hidden && 'opacity-55')}>
                <td className="w-8">
                  <ElementCrest element={el?.slug ?? 'all'} color={el?.color ?? undefined} light={el?.color_light ?? undefined} size={24} />
                </td>
                <td>
                  <Link to={`/admin/characters/${c.id}`} className="font-semibold text-white no-underline hover:text-[var(--accent)]">
                    {c.name}
                  </Link>
                  {c.is_hidden && <span className="chip ml-2 text-[10px]">{a('Đang ẩn', 'Hidden')}</span>}
                </td>
                <td>{tier ? <TierBadge tier={tier.slug} color={tier.color} size="sm" /> : <span className="text-[var(--mute)]">–</span>}</td>
                <td>{lookupName(el, lang)}</td>
                <td>{lookupName(lk?.adv_classes.find((x) => x.id === c.class_id), lang)}</td>
                <td>{c.weapon_type_id ? lookupName(lk?.weapon_types.find((x) => x.id === c.weapon_type_id), lang) : a('Mọi vũ khí', 'All weapons')}</td>
                <td>{lk?.rarities.find((x) => x.id === c.rarity_id)?.slug}</td>
                <td className="whitespace-nowrap text-right">
                  <SmallBtn onClick={() => navigate(`/admin/characters/${c.id}`)}>{a('Sửa', 'Edit')}</SmallBtn>
                  <SmallBtn disabled={busy === c.id} onClick={() => void duplicate(c)}>{a('Nhân bản', 'Duplicate')}</SmallBtn>
                  <SmallBtn disabled={busy === c.id} onClick={() => void toggleHidden(c)}>{c.is_hidden ? a('Hiện', 'Show') : a('Ẩn', 'Hide')}</SmallBtn>
                </td>
              </tr>
            );
          })}
          {list.length === 0 && (
            <tr>
              <td colSpan={8} className="py-8 text-center text-[var(--mute)]">{a('Không có nhân vật nào khớp.', 'No characters match.')}</td>
            </tr>
          )}
        </Table>
      )}
    </div>
  );
}

// ===========================================================================
// Form theo tab
// ===========================================================================
type TabKey = 'info' | 'skins' | 'tier' | 'kit' | 'builds' | 'buddies' | 'history';

export function CharacterEditor() {
  const { a } = useA();
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const isNew = id === 'new';
  const cid = isNew ? null : Number(id);
  const { data: rows, isLoading } = useCharacterRows();
  const character = rows?.find((c) => c.id === cid) ?? null;
  const tab = (params.get('tab') as TabKey) || 'info';
  const setTab = (t: TabKey) => setParams(t === 'info' ? {} : { tab: t }, { replace: true });

  if (!isNew && isLoading) return <Skeleton className="h-96" />;
  if (!isNew && !character) return <Notice kind="error">{a('Không tìm thấy nhân vật.', 'Character not found.')}</Notice>;

  return (
    <div>
      <PageHeader
        title={isNew ? a('Nhân vật mới', 'New character') : character!.name}
        sub={
          <Link to="/admin/characters" className="no-underline">
            ← {a('Danh sách nhân vật', 'All characters')}
          </Link>
        }
        actions={
          character && !character.is_hidden && (
            <Link to={`/c/${character.slug}`} className="btn" target="_blank" rel="noreferrer">
              {a('Xem trên site', 'View on site')}
            </Link>
          )
        }
      />
      {!isNew && (
        <Tabs
          value={tab}
          onChange={setTab}
          items={[
            { key: 'info', label: a('Thông tin', 'Info') },
            { key: 'skins', label: a('Skin & banner', 'Skins & banner') },
            { key: 'tier', label: a('Tier theo patch', 'Tier by patch') },
            { key: 'kit', label: 'Kit' },
            { key: 'builds', label: 'Builds' },
            { key: 'buddies', label: 'Buddy' },
            { key: 'history', label: a('Lịch sử', 'History') },
          ]}
        />
      )}
      {(isNew || tab === 'info') && <InfoForm character={character} />}
      {character && tab === 'skins' && <SkinsTab character={character} />}
      {character && tab === 'tier' && <TierTab character={character} />}
      {character && tab === 'kit' && <KitTab character={character} />}
      {character && tab === 'builds' && <BuildsTab character={character} />}
      {character && tab === 'buddies' && <BuddiesTab character={character} />}
      {character && tab === 'history' && <HistoryList characterId={character.id} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab Thông tin – react-hook-form + zod
// ---------------------------------------------------------------------------
const i18nSchema = z.object({ vi: z.string(), en: z.string().nullish() }).nullish();
const infoSchema = z.object({
  name: z.string().trim().min(1, 'Cần nhập tên'),
  slug: z.string().trim().regex(/^[a-z0-9-]*$/, 'Chỉ chữ thường, số và dấu -'),
  rarity_id: z.coerce.number().int().positive('Chọn độ hiếm'),
  element_id: z.coerce.number().int().positive('Chọn hệ'),
  class_id: z.coerce.number().int().positive('Chọn class'),
  weapon_type_id: z.coerce.number().int().nullable(),
  is_protagonist: z.boolean(),
  is_hidden: z.boolean(),
  sort: z.coerce.number().int(),
  release_patch_id: z.coerce.number().int().nullable(),
  summary: z.object({ vi: z.string().trim().min(1, 'Cần nhập tóm tắt tiếng Việt'), en: z.string().nullish() }),
  class_note: i18nSchema,
  obtain_note: i18nSchema,
  insight_note: i18nSchema,
  equip_note: i18nSchema,
  buddy_note: i18nSchema,
});
type InfoValues = z.infer<typeof infoSchema>;

function toValues(c: CharacterRow | null): InfoValues {
  return {
    name: c?.name ?? '',
    slug: c?.slug ?? '',
    rarity_id: c?.rarity_id ?? 0,
    element_id: c?.element_id ?? 0,
    class_id: c?.class_id ?? 0,
    weapon_type_id: c?.weapon_type_id ?? null,
    is_protagonist: c?.is_protagonist ?? false,
    is_hidden: c?.is_hidden ?? false,
    sort: c?.sort ?? 0,
    release_patch_id: c?.release_patch_id ?? null,
    summary: { vi: c?.summary?.vi ?? '', en: c?.summary?.en ?? '' },
    class_note: c?.class_note ?? null,
    obtain_note: c?.obtain_note ?? null,
    insight_note: c?.insight_note ?? null,
    equip_note: c?.equip_note ?? null,
    buddy_note: c?.attributes?.buddy_note ?? null,
  };
}

function InfoForm({ character }: { character: CharacterRow | null }) {
  const { a, lang } = useA();
  const navigate = useNavigate();
  const { data: lk } = useLookups();
  const { patches } = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const [reason, setReason] = useState('');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const form = useForm<InfoValues>({ resolver: zodResolver(infoSchema), defaultValues: toValues(character), mode: 'onChange' });
  const { register, control, handleSubmit, reset, formState, watch, setValue } = form;
  useEffect(() => reset(toValues(character)), [character, reset]);

  const name = watch('name');
  useEffect(() => {
    if (!character && !formState.dirtyFields.slug) setValue('slug', slugify(name ?? ''));
  }, [name, character, formState.dirtyFields.slug, setValue]);

  const onSave = handleSubmit(async (v) => {
    setSaveError(null);
    const row = {
      name: v.name.trim(),
      slug: v.slug || slugify(v.name),
      rarity_id: v.rarity_id,
      element_id: v.element_id,
      class_id: v.class_id,
      weapon_type_id: v.weapon_type_id || null,
      is_protagonist: v.is_protagonist,
      is_hidden: v.is_hidden,
      sort: v.sort,
      release_patch_id: v.release_patch_id || null,
      summary: cleanI18n(v.summary) ?? { vi: v.summary.vi },
      class_note: cleanI18n(v.class_note),
      obtain_note: cleanI18n(v.obtain_note),
      insight_note: cleanI18n(v.insight_note),
      equip_note: cleanI18n(v.equip_note),
      attributes: { ...(character?.attributes ?? {}), buddy_note: cleanI18n(v.buddy_note) ?? undefined },
    };
    try {
      if (character) {
        // Chống ghi đè: chỉ cập nhật nếu updated_at chưa đổi kể từ lúc mở form
        const { data, error } = await withReason(reason, () =>
          sb.from('characters').update(row).eq('id', character.id).eq('updated_at', character.updated_at).select('id'),
        );
        if (error) throw error;
        if (!data?.length) throw new Error(a('Đã có người sửa nhân vật này sau khi bạn mở form. Tải lại trang để xem bản mới.', 'Someone changed this character after you opened it. Reload to see the latest.'));
      } else {
        const { data, error } = await withReason(reason, () => sb.from('characters').insert(row).select('id').single());
        if (error) throw error;
        invalidate('characters');
        navigate(`/admin/characters/${(data as { id: number }).id}`, { replace: true });
        return;
      }
      setReason('');
      setSaved(true);
      invalidate('characters');
    } catch (err) {
      setSaveError(errorText(err));
    }
  });

  const e = formState.errors;
  return (
    <form onSubmit={(ev) => { ev.preventDefault(); void onSave(); }} className="space-y-5">
      <Panel title={a('Cơ bản', 'Basics')}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label={a('Tên', 'Name')} error={e.name?.message}>
            <Input {...register('name')} />
          </Field>
          <Field label="Slug" hint={a('Dùng trong URL /c/<slug>', 'Used in the URL /c/<slug>')} error={e.slug?.message}>
            <Input {...register('slug')} />
          </Field>
          <Field label={a('Thứ tự', 'Sort order')}>
            <Input type="number" {...register('sort')} />
          </Field>
          <Field label={a('Độ hiếm', 'Rarity')} error={e.rarity_id?.message}>
            <Select {...register('rarity_id')}>
              <option value={0}>–</option>
              {lk?.rarities.map((r) => <option key={r.id} value={r.id}>{r.slug}</option>)}
            </Select>
          </Field>
          <Field label={a('Hệ', 'Element')} error={e.element_id?.message}>
            <Select {...register('element_id')}>
              <option value={0}>–</option>
              {lk?.elements.map((r) => <option key={r.id} value={r.id}>{lookupName(r, lang)}</option>)}
            </Select>
          </Field>
          <Field label="Class" error={e.class_id?.message}>
            <Select {...register('class_id')}>
              <option value={0}>–</option>
              {lk?.adv_classes.map((r) => <option key={r.id} value={r.id}>{lookupName(r, lang)}</option>)}
            </Select>
          </Field>
          <Field label={a('Loại vũ khí', 'Weapon type')}>
            <Controller
              control={control}
              name="weapon_type_id"
              render={({ field }) => (
                <Select value={field.value ?? ''} onChange={(ev) => field.onChange(ev.target.value ? Number(ev.target.value) : null)}>
                  <option value="">{a('Mọi vũ khí', 'All weapons')}</option>
                  {lk?.weapon_types.map((r) => <option key={r.id} value={r.id}>{lookupName(r, lang)}</option>)}
                </Select>
              )}
            />
          </Field>
          <Field label={a('Ra mắt ở patch', 'Released in patch')}>
            <Controller
              control={control}
              name="release_patch_id"
              render={({ field }) => (
                <Select value={field.value ?? ''} onChange={(ev) => field.onChange(ev.target.value ? Number(ev.target.value) : null)}>
                  <option value="">–</option>
                  {patches.map((p) => <option key={p.id} value={p.id}>{p.version}</option>)}
                </Select>
              )}
            />
          </Field>
          <div className="flex flex-wrap items-end gap-x-5">
            <Controller control={control} name="is_protagonist" render={({ field }) => <Check checked={field.value} onChange={field.onChange} label={a('Nhân vật chính (Fated)', 'Protagonist (Fated)')} />} />
            <Controller control={control} name="is_hidden" render={({ field }) => <Check checked={field.value} onChange={field.onChange} label={a('Ẩn khỏi site', 'Hidden from site')} />} />
          </div>
        </div>
      </Panel>

      <Panel title={a('Nội dung', 'Content')}>
        <div className="space-y-4">
          <Controller control={control} name="summary" render={({ field }) => <I18nInput label={a('Tóm tắt', 'Summary')} required multiline value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="class_note" render={({ field }) => <I18nInput label={a('Ghi chú class', 'Class note')} hint={a('Vd: "beta: Disruptor"', 'E.g. "beta: Disruptor"')} value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="obtain_note" render={({ field }) => <I18nInput label={a('Cách nhận', 'How to obtain')} multiline value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="insight_note" render={({ field }) => <I18nInput label="Insight" multiline value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="equip_note" render={({ field }) => <I18nInput label={a('Ghi chú trang bị', 'Gear note')} multiline value={field.value} onChange={field.onChange} />} />
          <Controller control={control} name="buddy_note" render={({ field }) => <I18nInput label={a('Ghi chú buddy (khi chưa có buddy cụ thể)', 'Buddy note (when no specific buddy)')} multiline value={field.value} onChange={field.onChange} />} />
        </div>
      </Panel>

      <SaveBar
        dirty={formState.isDirty || !character}
        saving={formState.isSubmitting}
        canSave={formState.isValid}
        error={saveError}
        saved={saved}
        reason={reason}
        onReason={setReason}
        onSave={() => void onSave()}
        onReset={character ? () => reset(toValues(character)) : undefined}
      />
    </form>
  );
}

// ---------------------------------------------------------------------------
// Tab Tier theo patch
// ---------------------------------------------------------------------------
function TierTab({ character }: { character: CharacterRow }) {
  const { a } = useA();
  const { data: lk } = useLookups();
  const { data: lib } = useLibrary();
  const tiers = useTierRows();
  const wp = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const rows = useMemo(
    () => (tiers.data ?? []).filter((r) => r.character_id === character.id).sort((x, y) => (wp.ordOf(x.valid_from_patch) ?? 0) - (wp.ordOf(y.valid_from_patch) ?? 0)),
    [tiers.data, character.id, wp],
  );
  const currentRow = rows.find((r) => wp.visibleAt(r)) ?? null;

  const [tierId, setTierId] = useState<number | null>(null);
  const [sourceId, setSourceId] = useState<number | null>(null);
  const [note, setNote] = useState<I18n | null>(null);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const reset = () => {
    setTierId(currentRow?.tier_id ?? null);
    setSourceId(currentRow?.source_id ?? null);
    setNote(currentRow?.note ?? null);
  };
  useEffect(reset, [currentRow?.id, currentRow?.updated_at]); // eslint-disable-line react-hooks/exhaustive-deps

  const dirty = tierId !== (currentRow?.tier_id ?? null) || sourceId !== (currentRow?.source_id ?? null) || JSON.stringify(cleanI18n(note)) !== JSON.stringify(cleanI18n(currentRow?.note));

  const save = async () => {
    setSaving(true);
    setErr(null);
    try {
      await withReason(reason, async () => {
        if (tierId == null) {
          if (currentRow) await removePatched('character_tiers', currentRow, wp.draft?.id ?? null, wp.isAdmin);
          return;
        }
        const values = { tier_id: tierId, source_id: sourceId, note: cleanI18n(note) };
        if (currentRow) {
          const id = await ensureWritable('character_tiers', currentRow, wp.draft?.id ?? null, wp.isAdmin);
          const { error } = await sb.from('character_tiers').update(values).eq('id', id);
          if (error) throw error;
        } else {
          const { error } = await sb
            .from('character_tiers')
            .insert({ ...values, character_id: character.id, valid_from_patch: newRowPatch(wp.draft?.id ?? null, wp.current?.id ?? null, wp.isAdmin) });
          if (error) throw error;
        }
      });
      setReason('');
      setSaved(true);
      invalidate('tiers-all', 'characters');
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {!wp.canWrite && <Notice kind="warn">{a('Chưa có patch nháp – chỉ admin sửa được dữ liệu đang hiện. Nhờ admin tạo patch nháp.', 'No draft patch – only admins can edit live data. Ask an admin to create a draft.')}</Notice>}
      <Panel title={`${a('Tier ở patch', 'Tier at patch')} ${wp.working?.version ?? ''}${wp.draft ? ` (${a('nháp', 'draft')})` : ''}`}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tier">
            <Select value={tierId ?? ''} onChange={(e) => setTierId(e.target.value ? Number(e.target.value) : null)}>
              <option value="">{a('Chưa xếp hạng', 'Unranked')}</option>
              {lk?.tiers.map((t) => <option key={t.id} value={t.id}>{t.slug}</option>)}
            </Select>
          </Field>
          <Field label={a('Nguồn', 'Source')} className="sm:col-span-2">
            <Picker value={sourceId} onChange={setSourceId} options={(lib?.sources ?? []).map((s) => ({ id: s.id, label: s.title, sub: s.as_of ?? undefined }))} />
          </Field>
        </div>
        <div className="mt-4">
          <I18nInput label={a('Ghi chú', 'Note')} value={note} onChange={setNote} />
        </div>
      </Panel>

      <Panel title={a('Lịch sử tier qua các patch', 'Tier across patches')}>
        <Table head={[a('Từ patch', 'From'), a('Đến (không gồm)', 'Until (excl.)'), 'Tier', a('Ghi chú', 'Note')]}>
          {rows.map((r) => {
            const t = lk?.tiers.find((x) => x.id === r.tier_id);
            const from = wp.patches.find((p) => p.id === r.valid_from_patch);
            const to = wp.patches.find((p) => p.id === r.valid_to_patch);
            return (
              <tr key={r.id} className={cn(wp.visibleAt(r) && 'bg-[var(--surface-2)]')}>
                <td>{from?.version}{from?.status === 'draft' && <span className="chip ml-2 text-[10px]">{a('nháp', 'draft')}</span>}</td>
                <td>{to?.version ?? a('hiện tại', 'now')}</td>
                <td><TierBadge tier={t?.slug} color={t?.color} size="sm" /></td>
                <td className="text-[var(--ink-soft)]">{r.note?.vi}</td>
              </tr>
            );
          })}
          {rows.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-[var(--mute)]">{a('Chưa có tier nào.', 'No tier yet.')}</td></tr>}
        </Table>
      </Panel>

      <SaveBar dirty={dirty} saving={saving} canSave={wp.canWrite} error={err} saved={saved} reason={reason} onReason={setReason} onSave={() => void save()} onReset={reset} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tab Kit
// ---------------------------------------------------------------------------
const KIT_KINDS = ['passive', 'skill1', 'skill2', 'skill3', 'ultimate', 'squadmate', 'coop', 'note'];

interface KitRow extends PatchedRow {
  character_id: number;
  ord: number;
  kind: string;
  title: I18n;
  body: I18n;
  updated_at: string;
}

function KitTab({ character }: { character: CharacterRow }) {
  const { a } = useA();
  const wp = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const kit = useQuery({
    queryKey: ['admin', 'kit', character.id],
    queryFn: async () => {
      const { data, error } = await sb.from('kit_entries').select('*').eq('character_id', character.id).order('ord');
      if (error) throw error;
      return data as KitRow[];
    },
  });
  const rows = (kit.data ?? []).filter((r) => wp.visibleAt(r));
  const [err, setErr] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const refresh = () => {
    void kit.refetch();
    invalidate('kit');
  };

  const move = async (i: number, dir: -1 | 1) => {
    const x = rows[i];
    const y = rows[i + dir];
    if (!x || !y) return;
    setErr(null);
    try {
      await withReason(a('đổi thứ tự kit', 'reorder kit'), async () => {
        const xi = await ensureWritable('kit_entries', x, wp.draft?.id ?? null, wp.isAdmin);
        const yi = await ensureWritable('kit_entries', y, wp.draft?.id ?? null, wp.isAdmin);
        const r1 = await sb.from('kit_entries').update({ ord: y.ord === x.ord ? x.ord + dir : y.ord }).eq('id', xi);
        if (r1.error) throw r1.error;
        const r2 = await sb.from('kit_entries').update({ ord: x.ord }).eq('id', yi);
        if (r2.error) throw r2.error;
      });
      refresh();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  return (
    <div className="space-y-4">
      {!wp.canWrite && <Notice kind="warn">{a('Chưa có patch nháp – chỉ admin sửa được.', 'No draft patch – only admins can edit.')}</Notice>}
      {err && <Notice kind="error">{err}</Notice>}
      {kit.isLoading && <Skeleton className="h-40" />}
      {rows.map((r, i) => (
        <KitEditor
          key={`${r.id}-${r.updated_at}`}
          row={r}
          onSaved={refresh}
          onMove={(d) => void move(i, d)}
          first={i === 0}
          last={i === rows.length - 1}
        />
      ))}
      {adding ? (
        <KitEditor row={null} characterId={character.id} nextOrd={(rows.at(-1)?.ord ?? 0) + 1} onSaved={() => { setAdding(false); refresh(); }} onCancel={() => setAdding(false)} />
      ) : (
        <button type="button" className="btn" disabled={!wp.canWrite} onClick={() => setAdding(true)}>
          {a('Thêm mục kit', 'Add kit entry')}
        </button>
      )}
    </div>
  );
}

function KitEditor({ row, characterId, nextOrd, onSaved, onCancel, onMove, first, last }: {
  row: KitRow | null;
  characterId?: number;
  nextOrd?: number;
  onSaved: () => void;
  onCancel?: () => void;
  onMove?: (d: -1 | 1) => void;
  first?: boolean;
  last?: boolean;
}) {
  const { a } = useA();
  const wp = useWorkingPatch();
  const [kind, setKind] = useState(row?.kind ?? 'skill1');
  const [title, setTitle] = useState<I18n>(row?.title ?? { vi: '' });
  const [body, setBody] = useState<I18n>(row?.body ?? { vi: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const dirty = !row || kind !== row.kind || JSON.stringify(cleanI18n(title)) !== JSON.stringify(cleanI18n(row.title)) || JSON.stringify(cleanI18n(body)) !== JSON.stringify(cleanI18n(row.body));
  const valid = Boolean(title.vi?.trim() && body.vi?.trim());

  const save = async () => {
    setBusy(true);
    setErr(null);
    try {
      const values = { kind, title: cleanI18n(title), body: cleanI18n(body) };
      if (row) {
        const id = await ensureWritable('kit_entries', row, wp.draft?.id ?? null, wp.isAdmin);
        const { error } = await sb.from('kit_entries').update(values).eq('id', id);
        if (error) throw error;
      } else {
        const { error } = await sb.from('kit_entries').insert({
          ...values,
          character_id: characterId,
          ord: nextOrd ?? 0,
          valid_from_patch: newRowPatch(wp.draft?.id ?? null, wp.current?.id ?? null, wp.isAdmin),
        });
        if (error) throw error;
      }
      onSaved();
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!row || !window.confirm(a('Xoá mục kit này khỏi patch đang làm?', 'Remove this kit entry from the working patch?'))) return;
    setBusy(true);
    try {
      await removePatched('kit_entries', row, wp.draft?.id ?? null, wp.isAdmin);
      onSaved();
    } catch (e) {
      setErr(errorText(e));
      setBusy(false);
    }
  };

  return (
    <Panel
      title={row ? title.vi || a('(chưa có tiêu đề)', '(untitled)') : a('Mục kit mới', 'New kit entry')}
      actions={
        <>
          {onMove && <SmallBtn disabled={first || busy} onClick={() => onMove(-1)} title={a('Lên', 'Up')}>↑</SmallBtn>}
          {onMove && <SmallBtn disabled={last || busy} onClick={() => onMove(1)} title={a('Xuống', 'Down')}>↓</SmallBtn>}
          {row && <SmallBtn danger disabled={busy || !wp.canWrite} onClick={() => void remove()}>{a('Xoá', 'Remove')}</SmallBtn>}
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[180px_1fr]">
        <Field label={a('Loại', 'Kind')}>
          <Select value={kind} onChange={(e) => setKind(e.target.value)}>
            {KIT_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
          </Select>
        </Field>
        <I18nInput label={a('Tiêu đề', 'Title')} required value={title} onChange={setTitle} />
      </div>
      <div className="mt-4">
        <I18nInput label={a('Nội dung', 'Body')} required multiline value={body} onChange={setBody} />
      </div>
      {err && <div className="mt-3"><Notice kind="error">{err}</Notice></div>}
      <div className="mt-4 flex justify-end gap-2">
        {onCancel && <button type="button" className="btn" onClick={onCancel}>{a('Huỷ', 'Cancel')}</button>}
        <button type="button" className="btn btn-primary" disabled={!dirty || !valid || busy || !wp.canWrite} onClick={() => void save()}>
          {busy ? a('Đang lưu…', 'Saving…') : a('Lưu mục này', 'Save entry')}
        </button>
      </div>
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// Tab Buddy (không gắn patch)
// ---------------------------------------------------------------------------
interface CharBuddy {
  character_id: number;
  buddy_id: number;
  note: I18n | null;
  ord: number;
}

function BuddiesTab({ character }: { character: CharacterRow }) {
  const { a, lang } = useA();
  const { data: lib } = useLibrary();
  const { data: lk } = useLookups();
  const q = useQuery({
    queryKey: ['admin', 'char-buddies', character.id],
    queryFn: async () => {
      const { data, error } = await sb.from('character_buddies').select('*').eq('character_id', character.id).order('ord');
      if (error) throw error;
      return data as CharBuddy[];
    },
  });
  const [pick, setPick] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const run = async (fn: () => PromiseLike<{ error: unknown }>) => {
    setErr(null);
    const { error } = await fn();
    if (error) setErr(errorText(error));
    void q.refetch();
  };
  const used = new Set((q.data ?? []).map((b) => b.buddy_id));

  return (
    <div className="space-y-4">
      {err && <Notice kind="error">{err}</Notice>}
      <Table head={['Buddy', 'Tier', a('Hiệu ứng', 'Effect'), a('Ghi chú cho nhân vật này', 'Note for this character'), '']}>
        {(q.data ?? []).map((cb) => {
          const b = lib?.buddies.find((x) => x.id === cb.buddy_id);
          const t = lk?.tiers.find((x) => x.id === b?.tier_id);
          return (
            <tr key={cb.buddy_id}>
              <td className="font-semibold text-white">{b?.name}</td>
              <td>{t && <TierBadge tier={t.slug} color={t.color} size="sm" />}</td>
              <td className="max-w-xs text-[var(--ink-soft)]">{(lang === 'en' && b?.effect?.en) || b?.effect?.vi}</td>
              <td className="min-w-[220px]">
                <BuddyNote value={cb.note} onSave={(note) => void run(() => sb.from('character_buddies').update({ note: cleanI18n(note) }).eq('character_id', character.id).eq('buddy_id', cb.buddy_id))} />
              </td>
              <td className="text-right">
                <SmallBtn danger onClick={() => void run(() => sb.from('character_buddies').delete().eq('character_id', character.id).eq('buddy_id', cb.buddy_id))}>{a('Bỏ', 'Remove')}</SmallBtn>
              </td>
            </tr>
          );
        })}
        {q.data?.length === 0 && <tr><td colSpan={5} className="py-6 text-center text-[var(--mute)]">{a('Chưa gắn buddy nào.', 'No buddy linked.')}</td></tr>}
      </Table>
      <div className="flex flex-wrap items-end gap-3">
        <Field label={a('Thêm buddy', 'Add buddy')} className="w-72">
          <Picker value={pick} onChange={setPick} options={(lib?.buddies ?? []).filter((b) => !used.has(b.id)).map((b) => ({ id: b.id, label: b.name }))} />
        </Field>
        <button
          type="button"
          className="btn"
          disabled={pick == null}
          onClick={() => {
            const id = pick;
            setPick(null);
            void run(() => sb.from('character_buddies').insert({ character_id: character.id, buddy_id: id, ord: (q.data?.length ?? 0) + 1 }));
          }}
        >
          {a('Thêm', 'Add')}
        </button>
        <span className="text-[12px] text-[var(--mute)]">{a('Buddy mới tạo ở màn Thư viện.', 'Create new buddies in Library.')}</span>
      </div>
    </div>
  );
}

function BuddyNote({ value, onSave }: { value: I18n | null; onSave: (v: I18n) => void }) {
  const [v, setV] = useState(value?.vi ?? '');
  return (
    <Input
      value={v}
      onChange={(e) => setV(e.target.value)}
      onBlur={() => v !== (value?.vi ?? '') && onSave({ vi: v, en: value?.en ?? undefined })}
      className="h-9"
    />
  );
}

// ---------------------------------------------------------------------------
// Tab Skin – nhiều ảnh cho một nhân vật; skin mặc định là ảnh chính trên site
// ---------------------------------------------------------------------------
interface SkinRow {
  id: number;
  character_id: number;
  slug: string;
  name: I18n;
  image_path: string;
  icon_path: string | null;
  is_default: boolean;
  obtain_note: I18n | null;
  sort: number;
  attributes: { frame?: FrameMap } & Record<string, unknown>;
  updated_at: string;
}
type FrameMap = Partial<Record<FrameVariant, Partial<Frame>>>;

function SkinsTab({ character }: { character: CharacterRow }) {
  const { a, lang } = useA();
  const invalidate = useInvalidateAdmin();
  const q = useQuery({
    queryKey: ['admin', 'skins', character.id],
    queryFn: async () => {
      const { data, error } = await sb.from('character_skins').select('*').eq('character_id', character.id).order('is_default', { ascending: false }).order('sort').order('id');
      if (error) throw error;
      return data as SkinRow[];
    },
  });
  const [editing, setEditing] = useState<SkinRow | 'new' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const refresh = () => {
    void q.refetch();
    invalidate('skins'); // kèm media-index của site công khai
  };

  const makeDefault = async (s: SkinRow) => {
    setErr(null);
    try {
      await withReason(a('đổi skin mặc định', 'change default skin'), async () => {
        const r1 = await sb.from('character_skins').update({ is_default: false }).eq('character_id', character.id).eq('is_default', true);
        if (r1.error) throw r1.error;
        const r2 = await sb.from('character_skins').update({ is_default: true }).eq('id', s.id);
        if (r2.error) throw r2.error;
      });
      refresh();
    } catch (e) {
      setErr(errorText(e));
    }
  };

  const remove = async (s: SkinRow) => {
    if (!window.confirm(a(`Xoá skin "${s.name.vi}" và ảnh của nó?`, `Delete skin "${s.name.vi}" and its images?`))) return;
    setErr(null);
    const { error } = await sb.from('character_skins').delete().eq('id', s.id);
    if (error) return setErr(errorText(error));
    void removeImage(s.image_path);
    void removeImage(s.icon_path);
    if (editing !== 'new' && editing?.id === s.id) setEditing(null);
    refresh();
  };

  const rows = q.data ?? [];
  return (
    <div className="space-y-4">
      <BannerPanel key={character.updated_at} character={character} />
      <Notice>
        {a(
          'Skin mặc định là ảnh chính của nhân vật ở trang chủ, thẻ và hero. Có từ 2 skin trở lên, trang nhân vật hiện ô chọn skin. Chưa có skin nào → site dùng ảnh trong repo (nếu có) hoặc huy hiệu hệ.',
          'The default skin is the main image on the home page, cards and hero. With 2+ skins, the character page shows a skin picker. No skins → the site falls back to repo images or the element crest.',
        )}
      </Notice>
      {err && <Notice kind="error">{err}</Notice>}
      {editing && (
        <SkinEditor
          key={editing === 'new' ? 'new' : editing.id}
          character={character}
          row={editing === 'new' ? null : editing}
          isFirst={rows.length === 0}
          nextSort={(rows.at(-1)?.sort ?? 0) + 1}
          onClose={() => setEditing(null)}
          onSaved={() => {
            refresh();
            setEditing(null);
          }}
        />
      )}
      {q.isLoading && <Skeleton className="h-48" />}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {rows.map((s) => (
          <div key={s.id} className={cn('flex flex-col border bg-[var(--surface)]', s.is_default ? 'border-[var(--accent)]' : 'border-[var(--line-soft)]')}>
            <div className="relative aspect-[3/4] bg-[var(--surface-2)]">
              <img src={mediaUrl(s.image_path) ?? ''} alt={s.name.vi} loading="lazy" className="absolute inset-0 h-full w-full object-contain" />
              {s.is_default && <span className="tag absolute left-0 top-2">{a('Mặc định', 'Default')}</span>}
              {s.icon_path && <img src={mediaUrl(s.icon_path) ?? ''} alt="" className="absolute bottom-2 right-2 h-10 w-10 border border-[var(--line)] object-cover" />}
            </div>
            <div className="flex-1 px-3 py-2">
              <div className="truncate font-semibold text-white">{(lang === 'en' && s.name.en) || s.name.vi}</div>
              <div className="truncate text-[11px] text-[var(--mute)]">{s.slug}</div>
            </div>
            <div className="flex flex-wrap border-t border-[var(--line-soft)] px-1 py-1">
              <SmallBtn onClick={() => setEditing(s)}>{a('Sửa', 'Edit')}</SmallBtn>
              {!s.is_default && <SmallBtn onClick={() => void makeDefault(s)}>{a('Đặt mặc định', 'Make default')}</SmallBtn>}
              <SmallBtn danger onClick={() => void remove(s)}>{a('Xoá', 'Delete')}</SmallBtn>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => setEditing('new')}
          className="grid aspect-[3/4] place-items-center border border-dashed border-[var(--line)] text-[13px] font-semibold text-[var(--mute)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
        >
          + {a('Thêm skin', 'Add skin')}
        </button>
      </div>
    </div>
  );
}

function SkinEditor({ character, row, isFirst, nextSort, onClose, onSaved }: {
  character: CharacterRow;
  row: SkinRow | null;
  isFirst: boolean;
  nextSort: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { a } = useA();
  const [name, setName] = useState<I18n>(row?.name ?? { vi: isFirst ? 'Mặc định' : '', en: isFirst ? 'Default' : '' });
  const [slug, setSlug] = useState(row?.slug ?? '');
  const [image, setImage] = useState<string | null>(row?.image_path ?? null);
  const [icon, setIcon] = useState<string | null>(row?.icon_path ?? null);
  const [note, setNote] = useState<I18n | null>(row?.obtain_note ?? null);
  const [sort, setSort] = useState(row?.sort ?? nextSort);
  const [frame, setFrame] = useState<FrameMap>(row?.attributes?.frame ?? {});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const fileName = `${character.slug}-${slug || slugify(name.vi) || 'skin'}`;
  const valid = Boolean(name.vi.trim() && image);

  // Ảnh mới upload nhưng bấm Huỷ → xoá khỏi bucket
  const cancel = () => {
    if (image && image !== row?.image_path) void removeImage(image);
    if (icon && icon !== row?.icon_path) void removeImage(icon);
    onClose();
  };

  const save = async () => {
    setBusy(true);
    setErr(null);
    const values = {
      character_id: character.id,
      slug: slug.trim() || slugify(name.vi),
      name: cleanI18n(name),
      image_path: image,
      icon_path: icon,
      obtain_note: cleanI18n(note),
      sort,
      attributes: { ...(row?.attributes ?? {}), frame: Object.keys(frame).length ? frame : undefined },
      ...(row ? {} : { is_default: isFirst }),
    };
    const res = row
      ? await sb.from('character_skins').update(values).eq('id', row.id).eq('updated_at', row.updated_at).select('id')
      : await sb.from('character_skins').insert(values).select('id');
    setBusy(false);
    if (res.error) return setErr(errorText(res.error));
    if (!res.data?.length) return setErr(a('Đã có người sửa skin này. Đóng và mở lại.', 'Someone changed this skin. Close and reopen it.'));
    if (row && row.image_path !== image) void removeImage(row.image_path);
    if (row && row.icon_path && row.icon_path !== icon) void removeImage(row.icon_path);
    onSaved();
  };

  return (
    <Panel title={row ? `${a('Sửa skin', 'Edit skin')}: ${row.name.vi}` : a('Skin mới', 'New skin')} actions={<SmallBtn onClick={cancel}>{a('Đóng', 'Close')}</SmallBtn>}>
      <div className="grid gap-4 lg:grid-cols-[1fr_200px_120px]">
        <I18nInput label={a('Tên skin', 'Skin name')} required value={name} onChange={setName} />
        <Field label="Slug">
          <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder={slugify(name.vi)} />
        </Field>
        <Field label={a('Thứ tự', 'Sort')}>
          <Input type="number" value={sort} onChange={(e) => setSort(Number(e.target.value) || 0)} />
        </Field>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <ImageUpload label={`${a('Ảnh toàn thân', 'Full-body image')} *`} value={image} onChange={setImage} folder={`characters/${character.slug}`} name={fileName} mode="portrait" allowAnimated />
        <ImageUpload
          label={a('Ảnh vuông (icon, tuỳ chọn)', 'Square icon (optional)')}
          hint={a('Dùng cho thẻ nhỏ, ô tìm kiếm. Bỏ trống thì site cắt từ ảnh toàn thân.', 'Used for small cards and search. Leave empty to crop from the full-body image.')}
          value={icon}
          onChange={setIcon}
          folder={`characters/${character.slug}`}
          name={`${fileName}-icon`}
          mode="square"
          allowAnimated
        />
      </div>
      {image && (
        <div className="mt-5">
          <FrameEditor character={character} image={image} frame={frame} onChange={setFrame} />
        </div>
      )}
      <div className="mt-4">
        <I18nInput label={a('Cách nhận skin', 'How to obtain')} value={note} onChange={setNote} />
      </div>
      {err && <div className="mt-3"><Notice kind="error">{err}</Notice></div>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="btn" onClick={cancel}>{a('Huỷ', 'Cancel')}</button>
        <button type="button" className="btn btn-primary" disabled={!valid || busy} onClick={() => void save()}>
          {busy ? a('Đang lưu…', 'Saving…') : a('Lưu skin', 'Save skin')}
        </button>
      </div>
    </Panel>
  );
}

// ---------------------------------------------------------------------------
// Banner nền ở hero (ảnh tĩnh / ảnh động / video) – lưu vào characters.attributes.banner
// ---------------------------------------------------------------------------
interface BannerAttr {
  path: string;
  type: 'image' | 'video';
  x?: number;
  y?: number;
  dim?: number;
  fade?: number;
}

function BannerPanel({ character }: { character: CharacterRow }) {
  const { a } = useA();
  const { data: lk } = useLookups();
  const invalidate = useInvalidateAdmin();
  const el = lk?.elements.find((e) => e.id === character.element_id);
  const initial = (character.attributes?.banner as BannerAttr | undefined) ?? null;
  const [b, setB] = useState<BannerAttr | null>(initial);
  const [busy, setBusy] = useState<'upload' | 'save' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(b) !== JSON.stringify(initial);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy('upload');
    setErr(null);
    try {
      // Ảnh vừa tải mà chưa lưu → xoá trước khi thay bằng ảnh mới
      if (b && b.path !== initial?.path) void removeImage(b.path);
      const { path, kind } = await uploadMedia(file, `characters/${character.slug}`, `${character.slug}-banner`, 'banner', { allowAnimated: true, allowVideo: true });
      setB({ path, type: kind === 'video' ? 'video' : 'image', x: b?.x ?? 50, y: b?.y ?? 50, dim: b?.dim ?? DEFAULT_DIM, fade: b?.fade ?? DEFAULT_FADE });
      setSaved(false);
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  const save = async () => {
    setBusy('save');
    setErr(null);
    const attributes = { ...(character.attributes ?? {}), banner: b ?? undefined };
    const { data, error } = await withReason(a('đổi banner nền', 'change banner'), async () =>
      await sb.from('characters').update({ attributes }).eq('id', character.id).eq('updated_at', character.updated_at).select('id'),
    );
    setBusy(null);
    if (error) return setErr(errorText(error));
    if (!data?.length) return setErr(a('Nhân vật vừa được sửa ở nơi khác. Tải lại trang rồi thử lại.', 'This character changed elsewhere. Reload and try again.'));
    if (initial && initial.path !== b?.path) void removeImage(initial.path);
    setSaved(true);
    invalidate('characters', 'skins');
  };

  const discard = () => {
    if (b && b.path !== initial?.path) void removeImage(b.path);
    setB(initial);
  };

  const sliders: { k: 'x' | 'y' | 'dim' | 'fade'; label: string; min: number; max: number; def: number }[] = [
    { k: 'x', label: a('Lấy nét ngang', 'Focus X'), min: 0, max: 100, def: 50 },
    { k: 'y', label: a('Lấy nét dọc', 'Focus Y'), min: 0, max: 100, def: 50 },
    { k: 'dim', label: a('Tối toàn khung', 'Darken whole banner'), min: 0, max: 80, def: DEFAULT_DIM },
    { k: 'fade', label: a('Tối sau chữ (bên trái)', 'Darken behind text (left)'), min: 0, max: 90, def: DEFAULT_FADE },
  ];

  return (
    <Panel title={a('Banner nền ở hero', 'Hero background banner')}>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        {/* Xem trước gần giống hero trên site: banner phủ toàn khung, nhân vật bên phải, chữ bên trái */}
        <div className="relative aspect-[21/9] w-full overflow-hidden bg-[var(--bg)]">
          {b ? (
            <HeroBackdrop banner={{ ...b, url: mediaUrl(b.path)! }} color={el?.color ?? '#8a7a62'} />
          ) : (
            <div className="absolute inset-0 grid place-items-center text-[12px] text-[var(--mute)]">{a('Chưa có banner – hero dùng nền màu hệ', 'No banner – the hero uses the element color')}</div>
          )}
          <CharacterArt
            slug={character.slug}
            name={character.name}
            element={el?.slug ?? 'all'}
            color={el?.color ?? '#8a7a62'}
            light={el?.color_light ?? '#e8c77a'}
            variant="hero"
            bare={Boolean(b)}
            className="absolute inset-0 left-[35%] [mask-image:linear-gradient(90deg,transparent,black_30%)]"
          />
          <HeroScrim banner={b ? { ...b, url: '' } : null} />
          <span className="absolute bottom-4 left-5 font-display text-[40px] font-extrabold uppercase leading-none text-white">{character.name}</span>
          {b && <span className="tag absolute right-2 top-2">{b.type === 'video' ? 'Video' : a('Ảnh', 'Image')}</span>}
        </div>

        <div className="space-y-3">
          <label className={cn('btn w-full cursor-pointer', busy && 'pointer-events-none opacity-60')}>
            {busy === 'upload' ? a('Đang tải lên…', 'Uploading…') : b ? a('Đổi banner', 'Replace banner') : a('Chọn ảnh / video', 'Choose image / video')}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm" className="hidden" onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <p className="text-[11px] leading-relaxed text-[var(--mute)]">
            {a(
              'Ảnh tĩnh tự nén WebP (rộng ≤ 2400px). Ảnh động GIF / WebP động ≤ 8 MB, video MP4 / WebM ≤ 20 MB được giữ nguyên – nên dùng video 5–10 giây lặp, ngang 16:9, không tiếng (site luôn tắt tiếng).',
              'Static images are compressed to WebP (≤ 2400px wide). GIF / animated WebP ≤ 8 MB and MP4 / WebM ≤ 20 MB are kept as-is – a 5–10 s looping 16:9 clip works best (always muted on the site).',
            )}
          </p>
          {b &&
            sliders.map((sl) => (
              <label key={sl.k} className="block text-[12px] text-[var(--ink-soft)]">
                <span className="flex justify-between">
                  {sl.label}
                  <span className="tabular-nums text-[var(--mute)]">{b[sl.k] ?? sl.def}%</span>
                </span>
                <input
                  type="range"
                  min={sl.min}
                  max={sl.max}
                  value={b[sl.k] ?? sl.def}
                  onChange={(e) => { setB({ ...b, [sl.k]: Number(e.target.value) }); setSaved(false); }}
                  className="mt-1 w-full accent-[var(--accent)]"
                />
              </label>
            ))}
          {err && <Notice kind="error">{err}</Notice>}
          <div className="flex flex-wrap items-center gap-2">
            {b && (
              <button type="button" className="min-h-[36px] px-2 text-[12px] font-semibold text-[#ff9aac] hover:underline" onClick={() => { setB(null); setSaved(false); }}>
                {a('Gỡ banner', 'Remove banner')}
              </button>
            )}
            {dirty && <SmallBtn onClick={discard}>{a('Huỷ', 'Discard')}</SmallBtn>}
            <button type="button" className="btn btn-primary ml-auto min-h-[36px] px-4" disabled={!dirty || busy != null} onClick={() => void save()}>
              {busy === 'save' ? a('Đang lưu…', 'Saving…') : a('Lưu banner', 'Save banner')}
            </button>
          </div>
          {saved && !dirty && <p className="text-[12px] text-[#a8f0c6]">{a('Đã lưu – site cập nhật sau vài giây.', 'Saved – the site updates in a few seconds.')}</p>}
        </div>
      </div>
    </Panel>
  );
}

/** Căn khung ảnh toàn thân cho thẻ / hero / ô vai trò, xem trước trực tiếp. */
function FrameEditor({ character, image, frame, onChange }: { character: CharacterRow; image: string; frame: FrameMap; onChange: (f: FrameMap) => void }) {
  const { a } = useA();
  const { data: lk } = useLookups();
  const el = lk?.elements.find((e) => e.id === character.element_id);
  const [v, setV] = useState<FrameVariant>('card');
  const cur: Frame = { ...DEFAULT_FRAMES[v], ...frame[v] };
  const set = (k: keyof Frame, val: number) => onChange({ ...frame, [v]: { ...cur, [k]: val } });
  const reset = () => {
    const next = { ...frame };
    delete next[v];
    onChange(next);
  };
  const box = { card: 'aspect-[16/10] w-full max-w-sm', tile: 'aspect-[21/10] w-full max-w-md', hero: 'aspect-[16/10] w-full max-w-lg', avatar: 'aspect-square w-40' }[v];
  const sliders: { k: keyof Frame; label: string; min: number; max: number; step: number; fmt: (n: number) => string }[] = [
    { k: 'scale', label: a('Phóng to', 'Zoom'), min: 0.6, max: 3, step: 0.05, fmt: (n) => `${Math.round(n * 100)}%` },
    { k: 'x', label: a('Dịch ngang', 'Horizontal'), min: -60, max: 60, step: 1, fmt: (n) => `${n}%` },
    { k: 'y', label: a('Dịch dọc', 'Vertical'), min: -120, max: 60, step: 1, fmt: (n) => `${n}%` },
  ];
  return (
    <div className="border border-[var(--line-soft)] p-3">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-semibold text-[var(--ink-soft)]">{a('Căn khung ảnh', 'Image framing')}</span>
        {(['card', 'hero', 'tile', 'avatar'] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setV(k)}
            className={cn('min-h-[32px] px-3 text-[12px] font-bold uppercase tracking-[0.08em]', v === k ? 'bg-[var(--accent)] text-[var(--accent-ink)]' : 'bg-[var(--surface-2)] text-[var(--mute)] hover:text-white')}
          >
            {k === 'card' ? a('Thẻ', 'Card') : k === 'hero' ? 'Hero' : k === 'tile' ? a('Ô vai trò', 'Role tile') : a('Ảnh đại diện', 'Avatar')}
            {frame[k] && ' •'}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
        <CharacterArt
          slug={character.slug}
          name={character.name}
          element={el?.slug ?? 'all'}
          color={el?.color ?? '#8a7a62'}
          light={el?.color_light ?? '#e8c77a'}
          variant={v}
          srcOverride={mediaUrl(image)}
          frameOverride={cur}
          className={box}
        />
        <div className="space-y-3">
          {sliders.map((sl) => (
            <label key={sl.k} className="block text-[12px] text-[var(--ink-soft)]">
              <span className="flex justify-between">
                {sl.label}
                <span className="tabular-nums text-[var(--mute)]">{sl.fmt(cur[sl.k])}</span>
              </span>
              <input type="range" min={sl.min} max={sl.max} step={sl.step} value={cur[sl.k]} onChange={(e) => set(sl.k, Number(e.target.value))} className="mt-1 w-full accent-[var(--accent)]" />
            </label>
          ))}
          <button type="button" className="btn min-h-[36px] px-3" onClick={reset} disabled={!frame[v]}>
            {a('Về mặc định', 'Reset')}
          </button>
          <p className="text-[11px] text-[var(--mute)]">{a('Xem trước đúng như trên site. Nhớ bấm Lưu skin.', 'Preview matches the site. Remember to save the skin.')}</p>
        </div>
      </div>
    </div>
  );
}

export type { TierRow };
