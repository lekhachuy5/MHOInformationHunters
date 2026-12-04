/**
 * Dữ liệu dùng chung cho admin: danh mục, patch, thư viện, và quy tắc ghi bảng gắn patch.
 *
 * Bảng gắn patch (character_tiers, kit_entries, builds, teams):
 *  - "Patch đang làm" = patch nháp nếu có, nếu không là patch hiện tại.
 *  - Sửa một bản ghi thuộc patch đã publish khi đang có nháp → fork_for_patch tạo bản sao trong nháp
 *    (bản cũ đóng lại ở nháp) rồi sửa bản sao → site công khai chỉ đổi khi publish nháp.
 *  - Không có nháp: chỉ admin được sửa thẳng dữ liệu đang hiện (RLS: editor chỉ ghi bản ghi thuộc nháp).
 */
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/AuthProvider';
import { sb } from './ui';
import type { I18n } from './ui';

export interface Lookup {
  id: number;
  slug: string;
  name: I18n | null;
  sort: number;
  color?: string | null;
  color_light?: string | null;
  glyph?: string | null;
}

export interface Lookups {
  elements: Lookup[];
  weapon_types: Lookup[];
  adv_classes: Lookup[];
  armor_slots: Lookup[];
  visage_slots: Lookup[];
  rarities: Lookup[];
  tiers: Lookup[];
}

export const LOOKUP_TABLES = ['elements', 'weapon_types', 'adv_classes', 'armor_slots', 'visage_slots', 'rarities', 'tiers'] as const;

export function useLookups() {
  return useQuery({
    queryKey: ['admin', 'lookups'],
    staleTime: 10 * 60 * 1000,
    queryFn: async (): Promise<Lookups> => {
      const entries = await Promise.all(
        LOOKUP_TABLES.map(async (t) => {
          const { data, error } = await sb.from(t).select('*').order('sort');
          if (error) throw error;
          return [t, data as Lookup[]] as const;
        }),
      );
      return Object.fromEntries(entries) as unknown as Lookups;
    },
  });
}

/** Tên hiển thị của một mục danh mục (rarities không có name → slug). */
export function lookupName(l: Lookup | undefined, lang: 'vi' | 'en'): string {
  if (!l) return '–';
  return (lang === 'en' && l.name?.en) || l.name?.vi || l.slug;
}

// ---------------------------------------------------------------------------
// Patch
// ---------------------------------------------------------------------------
export interface Patch {
  id: number;
  version: string;
  ord: number;
  season: string | null;
  status: 'draft' | 'published' | 'archived';
  title: I18n | null;
  notes: I18n | null;
  released_on: string | null;
  published_at: string | null;
  updated_at: string;
}

export function usePatchList() {
  return useQuery({
    queryKey: ['admin', 'patch-list'],
    queryFn: async () => {
      const { data, error } = await sb.from('game_patches').select('*').order('ord', { ascending: false });
      if (error) throw error;
      return data as Patch[];
    },
  });
}

export interface PatchedRow {
  id: number;
  valid_from_patch: number;
  valid_to_patch: number | null;
}

/** Patch đang làm + các hàm kiểm tra hiệu lực / quyền ghi. */
export function useWorkingPatch() {
  const { isAdmin } = useAuth();
  const { data: patches, isLoading } = usePatchList();
  const ordOf = (id: number | null | undefined) => (id == null ? null : (patches?.find((p) => p.id === id)?.ord ?? null));
  const draft = patches?.filter((p) => p.status === 'draft').sort((a, b) => b.ord - a.ord)[0] ?? null;
  const current = patches?.filter((p) => p.status === 'published').sort((a, b) => b.ord - a.ord)[0] ?? null;
  const working = draft ?? current;

  const visibleAt = (row: PatchedRow, patchId = working?.id) => {
    const at = ordOf(patchId);
    const from = ordOf(row.valid_from_patch);
    const to = ordOf(row.valid_to_patch);
    return at != null && from != null && from <= at && (to == null || to > at);
  };

  /** Có ghi được không (tạo mới / sửa) ở patch đang làm. */
  const canWrite = Boolean(draft) || isAdmin;

  return { patches: patches ?? [], isLoading, draft, current, working, visibleAt, canWrite, ordOf, isAdmin };
}

/**
 * Trả về id bản ghi có thể sửa ở patch đang làm:
 *  - thuộc nháp → chính nó; - có nháp → fork sang nháp; - không nháp → admin sửa thẳng.
 */
export async function ensureWritable(table: 'character_tiers' | 'kit_entries' | 'builds' | 'teams', row: PatchedRow, draftId: number | null, isAdmin: boolean): Promise<number> {
  if (draftId == null) {
    if (!isAdmin) throw new Error('Cần một patch nháp để sửa dữ liệu. Nhờ admin tạo patch nháp ở màn Patch.');
    return row.id;
  }
  if (row.valid_from_patch === draftId) return row.id;
  const { data, error } = await sb.rpc('fork_for_patch', { p_table: table, p_row_id: row.id, p_patch_id: draftId });
  if (error) throw error;
  return data as number;
}

/** Patch gán cho bản ghi tạo mới. */
export function newRowPatch(draftId: number | null, currentId: number | null, isAdmin: boolean): number {
  if (draftId != null) return draftId;
  if (isAdmin && currentId != null) return currentId;
  throw new Error('Cần một patch nháp để thêm dữ liệu. Nhờ admin tạo patch nháp ở màn Patch.');
}

/**
 * "Xoá" bản ghi gắn patch ở patch đang làm: bản thuộc nháp → xoá thật;
 * bản thuộc patch đã publish → đóng hiệu lực từ nháp (fork rồi xoá bản sao).
 */
export async function removePatched(table: 'character_tiers' | 'kit_entries' | 'builds' | 'teams', row: PatchedRow, draftId: number | null, isAdmin: boolean) {
  const id = await ensureWritable(table, row, draftId, isAdmin);
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Thư viện
// ---------------------------------------------------------------------------
export interface Skill { id: number; slug: string; name: string; max_level: number; is_core: boolean; is_set_skill: boolean; description: I18n | null; updated_at: string }
export interface Weapon { id: number; slug: string; name: string; weapon_type_id: number; element_id: number | null; attack: number | null; element_value: number | null; affinity: number | null; sharpness: string | null; rank: string | null; attributes: Record<string, unknown>; updated_at: string }
export interface ArmorPiece { id: number; slug: string; name: string; slot_id: number; set_name: string | null; rank: string | null; updated_at: string }
export interface Visage { id: number; slug: string; name: string; slot_id: number; season: string | null; note: I18n | null; updated_at: string }
export interface Buddy { id: number; slug: string; name: string; rarity_id: number | null; class_id: number | null; tier_id: number | null; effect: I18n | null; updated_at: string }
export interface SourceRow { id: number; slug: string; title: string; url: string | null; as_of: string | null; attributes: Record<string, unknown>; updated_at: string }

export interface Library {
  armor_skills: Skill[];
  weapons: Weapon[];
  armor_pieces: ArmorPiece[];
  visages: Visage[];
  buddies: Buddy[];
  sources: SourceRow[];
}

export const LIBRARY_TABLES = ['armor_skills', 'weapons', 'armor_pieces', 'visages', 'buddies', 'sources'] as const;
export type LibraryTable = (typeof LIBRARY_TABLES)[number];

export function useLibrary() {
  return useQuery({
    queryKey: ['admin', 'library'],
    queryFn: async (): Promise<Library> => {
      const entries = await Promise.all(
        LIBRARY_TABLES.map(async (t) => {
          const { data, error } = await sb.from(t).select('*').order(t === 'sources' ? 'title' : 'name');
          if (error) throw error;
          return [t, data] as const;
        }),
      );
      return Object.fromEntries(entries) as unknown as Library;
    },
  });
}

export function useInvalidateAdmin() {
  const qc = useQueryClient();
  return (...keys: string[]) => {
    for (const k of keys) void qc.invalidateQueries({ queryKey: ['admin', k] });
    // Dữ liệu công khai (trang chủ / trang nhân vật) cũng đổi
    for (const k of ['characters', 'profile', 'teams', 'patches', 'patch-changes', 'media-index']) void qc.invalidateQueries({ queryKey: [k] });
  };
}

// ---------------------------------------------------------------------------
// Nhân vật (bảng gốc – editor thấy cả nhân vật ẩn)
// ---------------------------------------------------------------------------
export interface CharacterRow {
  id: number;
  slug: string;
  name: string;
  rarity_id: number;
  element_id: number;
  class_id: number;
  weapon_type_id: number | null;
  is_protagonist: boolean;
  class_note: I18n | null;
  summary: I18n;
  obtain_note: I18n | null;
  insight_note: I18n | null;
  equip_note: I18n | null;
  release_patch_id: number | null;
  sort: number;
  is_hidden: boolean;
  attributes: { buddy_note?: I18n } & Record<string, unknown>;
  updated_at: string;
}

export function useCharacterRows() {
  return useQuery({
    queryKey: ['admin', 'characters'],
    queryFn: async () => {
      const { data, error } = await sb.from('characters').select('*').order('sort').order('name');
      if (error) throw error;
      return data as CharacterRow[];
    },
  });
}

export interface TierRow extends PatchedRow {
  character_id: number;
  tier_id: number;
  source_id: number | null;
  note: I18n | null;
  updated_at: string;
}

export function useTierRows() {
  return useQuery({
    queryKey: ['admin', 'tiers-all'],
    queryFn: async () => {
      const { data, error } = await sb.from('character_tiers').select('*');
      if (error) throw error;
      return data as TierRow[];
    },
  });
}
