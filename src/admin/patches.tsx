/**
 * Màn Patch (admin, SPECS 8.2): tạo patch nháp; sửa nhanh tier mọi nhân vật trong nháp;
 * xem trước site ở chế độ nháp; so sánh nháp với patch hiện tại; Publish.
 */
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { usePatch } from '@/app/PatchProvider';
import { ElementCrest } from '@/components/ElementCrest';
import { TierBadge } from '@/components/badges';
import { Skeleton } from '@/components/feedback';
import { withReason } from '@/lib/supabase';
import { ensureWritable, lookupName, removePatched, useCharacterRows, useInvalidateAdmin, useLookups, useTierRows, useWorkingPatch, type Patch } from './data';
import { cleanI18n, errorText, Field, I18nInput, Input, Notice, PageHeader, Panel, Select, Table, sb, useA, type I18n } from './ui';

/** 1.0.9 → 10009, 1.2.3 → 10203 (cùng quy ước với seed). */
function suggestOrd(version: string, fallback: number) {
  const m = version.trim().match(/^(\d+)\.(\d+)\.(\d+)$/);
  return m ? Number(m[1]) * 10000 + Number(m[2]) * 100 + Number(m[3]) : fallback;
}

export function PatchesScreen() {
  const { a } = useA();
  const wp = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const navigate = useNavigate();
  const { setPatch } = usePatch();
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const publish = async (p: Patch) => {
    if (!window.confirm(a(`Publish patch ${p.version}? Site công khai sẽ chuyển sang patch này ngay.`, `Publish patch ${p.version}? The public site switches to it immediately.`))) return;
    setBusy(true);
    setErr(null);
    const { error } = await sb.rpc('publish_patch', { p_patch_id: p.id });
    setBusy(false);
    if (error) return setErr(errorText(error));
    invalidate('patch-list', 'patches', 'characters', 'tiers-all');
  };

  const preview = (p: Patch) => {
    setPatch(p.version);
    navigate('/');
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Patch" sub={a('Mọi thay đổi dữ liệu nên làm trong patch nháp, xem trước, rồi publish.', 'Make data changes in a draft patch, preview, then publish.')} />
      {err && <Notice kind="error">{err}</Notice>}

      <Table head={[a('Phiên bản', 'Version'), 'Ord', 'Season', a('Trạng thái', 'Status'), a('Phát hành', 'Released'), '']}>
        {wp.patches.map((p) => (
          <tr key={p.id}>
            <td className="font-semibold text-white">{p.version}</td>
            <td className="tabular-nums text-[var(--mute)]">{p.ord}</td>
            <td>{p.season ?? '–'}</td>
            <td>
              <span className={p.status === 'draft' ? 'tag' : p.id === wp.current?.id ? 'tag-outline' : 'chip'}>
                {p.status === 'draft' ? a('Nháp', 'Draft') : p.id === wp.current?.id ? a('Hiện tại', 'Current') : p.status}
              </span>
            </td>
            <td className="text-[var(--mute)]">{p.released_on ?? '–'}</td>
            <td className="whitespace-nowrap text-right">
              {p.status === 'draft' && (
                <>
                  <button type="button" className="btn mr-2 min-h-[36px] px-3" onClick={() => preview(p)}>{a('Xem trước trên site', 'Preview on site')}</button>
                  <button type="button" className="btn btn-primary min-h-[36px] px-3" disabled={busy} onClick={() => void publish(p)}>Publish</button>
                </>
              )}
            </td>
          </tr>
        ))}
      </Table>

      {wp.draft ? (
        <>
          <DraftInfo key={wp.draft.id} draft={wp.draft} />
          <DraftCompare draft={wp.draft} />
          <TierQuickTable />
        </>
      ) : (
        <CreateDraft />
      )}
    </div>
  );
}

function CreateDraft() {
  const { a } = useA();
  const wp = useWorkingPatch();
  const invalidate = useInvalidateAdmin();
  const maxOrd = Math.max(0, ...wp.patches.map((p) => p.ord));
  const [version, setVersion] = useState('');
  const [ord, setOrd] = useState<string>('');
  const [season, setSeason] = useState(wp.current?.season ?? '');
  const [title, setTitle] = useState<I18n | null>(null);
  const [notes, setNotes] = useState<I18n | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const ordValue = ord ? Number(ord) : suggestOrd(version, maxOrd + 1);
  const exists = wp.patches.some((p) => p.version === version.trim());

  const create = async () => {
    setBusy(true);
    setErr(null);
    const { error } = await sb.rpc('create_patch', { p_version: version.trim(), p_ord: ordValue, p_season: season.trim() || null, p_title: cleanI18n(title), p_notes: cleanI18n(notes) });
    setBusy(false);
    if (error) return setErr(errorText(error));
    invalidate('patch-list', 'patches');
  };

  return (
    <Panel title={a('Tạo patch nháp', 'Create a draft patch')}>
      <p className="mb-4 text-[13px] text-[var(--mute)]">
        {a('Nháp chỉ editor/admin thấy. Mọi sửa đổi tier, kit, build, team sẽ vào nháp; site công khai giữ nguyên cho tới khi publish.', 'Drafts are only visible to editors/admins. Tier, kit, build and team edits go into the draft; the public site is unchanged until you publish.')}
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label={a('Phiên bản', 'Version')} error={exists ? a('Đã có patch này', 'Already exists') : undefined}>
          <Input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.0.10" />
        </Field>
        <Field label="Ord" hint={a(`Tự tính từ phiên bản; phải lớn hơn ${wp.current?.ord ?? 0}`, `From the version; must be above ${wp.current?.ord ?? 0}`)}>
          <Input type="number" value={ord} onChange={(e) => setOrd(e.target.value)} placeholder={String(ordValue)} />
        </Field>
        <Field label="Season">
          <Input value={season} onChange={(e) => setSeason(e.target.value)} placeholder="S1" />
        </Field>
      </div>
      <div className="mt-4 space-y-4">
        <I18nInput label={a('Tiêu đề', 'Title')} value={title} onChange={setTitle} />
        <I18nInput label={a('Ghi chú patch', 'Patch notes')} multiline value={notes} onChange={setNotes} />
      </div>
      {err && <div className="mt-3"><Notice kind="error">{err}</Notice></div>}
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-primary" disabled={busy || !version.trim() || exists} onClick={() => void create()}>
          {busy ? a('Đang tạo…', 'Creating…') : a('Tạo patch nháp', 'Create draft')}
        </button>
      </div>
    </Panel>
  );
}

function DraftInfo({ draft }: { draft: Patch }) {
  const { a } = useA();
  const invalidate = useInvalidateAdmin();
  const [season, setSeason] = useState(draft.season ?? '');
  const [released, setReleased] = useState(draft.released_on ?? '');
  const [title, setTitle] = useState<I18n | null>(draft.title);
  const [notes, setNotes] = useState<I18n | null>(draft.notes);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);

  const save = async () => {
    setBusy(true);
    setMsg(null);
    const { error } = await sb
      .from('game_patches')
      .update({ season: season.trim() || null, released_on: released || null, title: cleanI18n(title), notes: cleanI18n(notes) })
      .eq('id', draft.id);
    setBusy(false);
    if (error) return setMsg({ kind: 'error', text: errorText(error) });
    setMsg({ kind: 'success', text: a('Đã lưu', 'Saved') });
    invalidate('patch-list', 'patches');
  };

  return (
    <Panel title={`${a('Patch nháp', 'Draft patch')} ${draft.version}`}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Season"><Input value={season} onChange={(e) => setSeason(e.target.value)} /></Field>
        <Field label={a('Ngày phát hành (tuỳ chọn)', 'Release date (optional)')}><Input type="date" value={released} onChange={(e) => setReleased(e.target.value)} /></Field>
      </div>
      <div className="mt-4 space-y-4">
        <I18nInput label={a('Tiêu đề', 'Title')} value={title} onChange={setTitle} />
        <I18nInput label={a('Ghi chú patch', 'Patch notes')} multiline value={notes} onChange={setNotes} />
      </div>
      {msg && <div className="mt-3"><Notice kind={msg.kind}>{msg.text}</Notice></div>}
      <div className="mt-4 flex justify-end">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void save()}>{busy ? a('Đang lưu…', 'Saving…') : a('Lưu thông tin patch', 'Save patch info')}</button>
      </div>
    </Panel>
  );
}

interface Changes {
  previous: string | null;
  tiers: { slug: string; name: string; from: string | null; to: string; direction: 'up' | 'down' | 'new' }[];
  builds: { character: string; character_name: string; slug: string; name: I18n; is_new: boolean }[];
  teams: { slug: string; name: I18n; is_new: boolean }[];
}

function DraftCompare({ draft }: { draft: Patch }) {
  const { a } = useA();
  const q = useQuery({
    queryKey: ['admin', 'draft-compare', draft.id],
    queryFn: async () => {
      const { data, error } = await sb.rpc('patch_changes', { p_version: draft.version });
      if (error) throw error;
      return data as Changes;
    },
  });
  return (
    <Panel title={a(`So sánh nháp ${draft.version} với patch trước`, `Draft ${draft.version} vs previous patch`)} actions={<button type="button" className="btn min-h-[36px] px-3" onClick={() => void q.refetch()}>{a('Làm mới', 'Refresh')}</button>}>
      {q.isLoading ? (
        <Skeleton className="h-24" />
      ) : q.error ? (
        <Notice kind="error">{errorText(q.error)}</Notice>
      ) : q.data && !q.data.tiers.length && !q.data.builds.length && !q.data.teams.length ? (
        <p className="text-[13px] text-[var(--mute)]">{a('Nháp chưa có thay đổi nào.', 'No changes in the draft yet.')}</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-3">
          <div>
            <h3 className="mb-2 text-[15px] text-white">Tier ({q.data?.tiers.length ?? 0})</h3>
            <ul className="space-y-1 text-[13px]">
              {q.data?.tiers.map((t) => (
                <li key={t.slug} className="flex items-center gap-2">
                  <span className="flex-1">{t.name}</span>
                  {t.from && <TierBadge tier={t.from} size="sm" />}
                  <span className={t.direction === 'up' ? 'text-[var(--good)]' : t.direction === 'down' ? 'text-[var(--bad)]' : 'text-[var(--accent)]'}>{t.direction === 'up' ? '▲' : t.direction === 'down' ? '▼' : '✦'}</span>
                  <TierBadge tier={t.to} size="sm" />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-[15px] text-white">Build ({q.data?.builds.length ?? 0})</h3>
            <ul className="space-y-1 text-[13px]">
              {q.data?.builds.map((b) => (
                <li key={`${b.character}-${b.slug}`}>
                  <strong className="text-white">{b.character_name}</strong> {b.name.vi} <span className="chip text-[10px]">{b.is_new ? a('Mới', 'New') : a('Đổi', 'Changed')}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 text-[15px] text-white">Team ({q.data?.teams.length ?? 0})</h3>
            <ul className="space-y-1 text-[13px]">
              {q.data?.teams.map((t) => (
                <li key={t.slug}>
                  {t.name.vi} <span className="chip text-[10px]">{t.is_new ? a('Mới', 'New') : a('Đổi', 'Changed')}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </Panel>
  );
}

/** Bảng tier mọi nhân vật trong nháp – đổi là lưu ngay. */
function TierQuickTable() {
  const { a, lang } = useA();
  const wp = useWorkingPatch();
  const { data: lk } = useLookups();
  const { data: chars } = useCharacterRows();
  const tiers = useTierRows();
  const invalidate = useInvalidateAdmin();
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      (chars ?? [])
        .filter((c) => !c.is_hidden)
        .map((c) => {
          const mine = (tiers.data ?? []).filter((t) => t.character_id === c.id);
          return { c, draftRow: mine.find((t) => wp.visibleAt(t, wp.draft?.id)) ?? null, currentRow: mine.find((t) => wp.visibleAt(t, wp.current?.id)) ?? null };
        }),
    [chars, tiers.data, wp],
  );

  const change = async (cid: number, tierId: number | null, row: (typeof rows)[number]['draftRow']) => {
    setBusy(cid);
    setErr(null);
    try {
      await withReason(a('sửa nhanh tier', 'quick tier edit'), async () => {
        if (tierId == null) {
          if (row) await removePatched('character_tiers', row, wp.draft?.id ?? null, true);
          return;
        }
        if (row) {
          const id = await ensureWritable('character_tiers', row, wp.draft?.id ?? null, true);
          const { error } = await sb.from('character_tiers').update({ tier_id: tierId }).eq('id', id);
          if (error) throw error;
        } else {
          const { error } = await sb.from('character_tiers').insert({ character_id: cid, tier_id: tierId, valid_from_patch: wp.draft!.id });
          if (error) throw error;
        }
      });
      await tiers.refetch();
      invalidate('tiers-all', 'draft-compare', 'characters');
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Panel title={a('Sửa nhanh tier trong nháp', 'Quick tier edit in draft')}>
      {err && <div className="mb-3"><Notice kind="error">{err}</Notice></div>}
      <Table head={[a('Nhân vật', 'Character'), `${a('Hiện tại', 'Current')} (${wp.current?.version ?? '–'})`, `${a('Nháp', 'Draft')} (${wp.draft?.version ?? ''})`]}>
        {rows.map(({ c, draftRow, currentRow }) => {
          const el = lk?.elements.find((e) => e.id === c.element_id);
          const cur = lk?.tiers.find((t) => t.id === currentRow?.tier_id);
          const changed = (draftRow?.tier_id ?? null) !== (currentRow?.tier_id ?? null);
          return (
            <tr key={c.id} className={changed ? 'bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]' : undefined}>
              <td>
                <span className="inline-flex items-center gap-2">
                  <ElementCrest element={el?.slug ?? 'all'} color={el?.color ?? undefined} light={el?.color_light ?? undefined} size={20} />
                  <span className="text-white">{c.name}</span>
                  <span className="text-[11px] text-[var(--mute)]">{lookupName(el, lang)}</span>
                </span>
              </td>
              <td>{cur ? <TierBadge tier={cur.slug} color={cur.color} size="sm" /> : '–'}</td>
              <td>
                <Select
                  className="h-9 w-28"
                  disabled={busy === c.id}
                  value={draftRow?.tier_id ?? ''}
                  onChange={(e) => void change(c.id, e.target.value ? Number(e.target.value) : null, draftRow)}
                >
                  <option value="">–</option>
                  {lk?.tiers.map((t) => <option key={t.id} value={t.id}>{t.slug}</option>)}
                </Select>
              </td>
            </tr>
          );
        })}
      </Table>
    </Panel>
  );
}
