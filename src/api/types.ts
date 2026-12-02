/**
 * Kiểu dữ liệu trả về từ các RPC jsonb (0007_rpc.sql). Bảng/cột thường lấy từ
 * src/types/db.ts (sinh tự động); RPC trả jsonb nên khai báo hình dạng ở đây.
 */
import type { I18nText } from '@/lib/i18n';

export interface ElementInfo {
  slug: string;
  name: I18nText;
  color: string;
  color_light: string;
}

export interface CharacterListItem {
  id: number;
  slug: string;
  name: string;
  rarity: string;
  element: string;
  element_name: I18nText;
  element_color: string;
  element_color_light: string;
  adv_class: string;
  class_name: I18nText;
  weapon_type: string | null;
  weapon_name: I18nText;
  weapon_glyph: string | null;
  is_protagonist: boolean;
  tier: string | null;
  tier_sort: number | null;
  tier_color: string | null;
  summary: I18nText;
  sort: number;
}

export interface SourceInfo {
  title: string;
  url: string | null;
  as_of: string | null;
}

export interface BuildSkill {
  slug: string;
  name: string;
  level: number | null;
  max_level: number;
  is_core: boolean;
  is_set_skill: boolean;
  description: I18nText;
}

export interface BuildArmorSlot {
  slot: string;
  slot_name: I18nText;
  piece: { slug: string; name: string; rank: string | null; set_name: string | null } | null;
}

export interface BuildVisageSlot {
  slot: 'core' | 'set2' | 'set4' | string;
  slot_name: I18nText;
  is_inferred: boolean;
  visage: { slug: string; name: string; note: I18nText } | null;
}

export interface Build {
  id: number;
  slug: string;
  ord: number;
  name: I18nText;
  when_to_use: I18nText;
  rationale: I18nText;
  target: 'normal' | 'radiant';
  element: ElementInfo | null;
  is_inferred: boolean;
  weapon_label: I18nText;
  attributes: { weapon_alt?: I18nText } & Record<string, unknown>;
  updated_at: string;
  weapon: {
    slug: string;
    name: string;
    rank: string | null;
    attack: number | null;
    element_value: number | null;
    affinity: number | null;
    sharpness: string | null;
    attributes: { ammo?: string[]; note?: string } & Record<string, unknown>;
    type: { slug: string; name: I18nText; glyph: string | null };
    element: ElementInfo | null;
  } | null;
  skills: BuildSkill[];
  armor: BuildArmorSlot[];
  visages: BuildVisageSlot[];
  source: SourceInfo | null;
}

export interface KitEntry {
  kind: string;
  title: I18nText;
  body: I18nText;
}

export interface BuddyEntry {
  slug: string;
  name: string;
  tier: string | null;
  effect: I18nText;
  note: I18nText;
}

export interface CharacterProfile {
  patch: { id: number; version: string; status: string; season: string | null };
  character: {
    id: number;
    slug: string;
    name: string;
    rarity: string;
    element: ElementInfo;
    class: { slug: string; name: I18nText };
    class_note: I18nText;
    weapon_type: { slug: string; name: I18nText; glyph: string | null } | null;
    is_protagonist: boolean;
    summary: I18nText;
    obtain_note: I18nText;
    insight_note: I18nText;
    equip_note: I18nText;
    attributes: { buddy_note?: I18nText } & Record<string, unknown>;
    release_patch: string | null;
  };
  tier: { slug: string; color: string; note: I18nText; source: SourceInfo | null } | null;
  kit: KitEntry[];
  builds: Build[];
  buddies: BuddyEntry[];
  prev: string | null;
  next: string | null;
  last_change: { at: string; patch: string | null } | null;
}

export interface TeamMember {
  slot: number;
  is_main: boolean;
  note: I18nText;
  character: {
    slug: string;
    name: string;
    rarity: string;
    element: ElementInfo;
    class: string;
    weapon_glyph: string | null;
  } | null;
}

export interface Team {
  id: number;
  slug: string;
  name: I18nText;
  is_f2p: boolean;
  note: I18nText;
  swaps: I18nText;
  ord: number;
  element: ElementInfo;
  members: TeamMember[];
}

export interface GamePatch {
  id: number;
  version: string;
  ord: number;
  season: string | null;
  status: 'draft' | 'published' | 'archived';
  title: I18nText;
  released_on: string | null;
}

export interface PatchChanges {
  patch: { version: string; season: string | null; status: string; title: I18nText; notes: I18nText; released_on: string | null };
  previous: string | null;
  tiers: { slug: string; name: string; from: string | null; to: string; direction: 'up' | 'down' | 'new' }[];
  builds: { character: string; character_name: string; slug: string; name: I18nText; is_new: boolean }[];
  teams: { slug: string; name: I18nText; element: ElementInfo; is_new: boolean }[];
}
