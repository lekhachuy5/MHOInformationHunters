/**
 * Seed dữ liệu ban đầu (SPECS mục 6).
 *
 *   npm run db:seed:sql   → sinh supabase/seed.sql từ seed-data.json (supabase db reset tự chạy file này)
 *   npm run db:seed       → sinh + chạy lên DB trong SUPABASE_DB_URL (mặc định DB local)
 *
 * Seed chạy trong 1 transaction với `SET LOCAL audit.skip = 'on'` để audit log không bị
 * tràn bản ghi khởi tạo. Idempotent: upsert theo slug; bản ghi gắn patch 1.0.9 được thay mới.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { slugify } from './lib/slug.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------
// Kiểu dữ liệu seed-data.json (DOCUMENTATION 3.1)
// ---------------------------------------------------------------------------
interface SeedBuild {
  n: string;
  when: string;
  w: string;
  a: string[];
  s: string[];
  why: string;
  guess?: boolean;
  vis?: string;
}
interface SeedCharacter {
  id: string;
  n: string;
  r: string;
  el: string;
  cls: string;
  w: string;
  wg: string;
  tier: string;
  sum: string;
  kit: [string, string][];
  builds: SeedBuild[];
  buddy?: string;
  insight?: string;
  eqNote?: string;
  vis?: boolean;
}
interface SeedTeam {
  n: string;
  el: string;
  m: (string | null)[];
  s: string;
  t: string;
}
export interface SeedData {
  meta: { game: string; version: string; asOf: string };
  armorSkills: { name: string; isCore: boolean; description: { vi: string; en?: string } }[];
  characters: SeedCharacter[];
  teams: SeedTeam[];
}

// ---------------------------------------------------------------------------
// Hằng số
// ---------------------------------------------------------------------------
const PATCH = { version: '1.0.9', ord: 10009, season: 'S0', releasedOn: '2026-11-27' };

const SOURCES = [
  { slug: 'gamewith-tier-list', title: 'GameWith – Adventurer Tier List', url: 'https://gamewith.ai/monster-hunter-outlanders/en/articles/adventurer-tier-list', asOf: '2026-12-01' },
  { slug: 'gamewith-best-builds', title: 'GameWith – Best builds', url: 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-builds', asOf: '2026-12-01' },
  { slug: 'gamewith-best-team', title: 'GameWith – Best Team', url: 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-team', asOf: '2026-12-01' },
  { slug: 'gamewith-best-sr', title: 'GameWith – Best SR Adventurers', url: 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-sr-adventurers', asOf: '2026-12-01' },
  { slug: 'mhwiki-adventurers', title: 'Monster Hunter Wiki – Adventurers', url: 'https://www.monsterhunterwiki.org/wiki/Adventurers', asOf: '2026-12-01' },
  { slug: 'axeetech-tier-list', title: 'AxeeTech – Tier List', url: 'https://axeetech.com/?p=118484', asOf: '2026-11-08' },
  { slug: 'grindnstrat-buddy-tier-list', title: 'Grind n Strat – Buddy Tier List', url: 'https://grindnstrat.com/?p=9371', asOf: '2026-11-01' },
  { slug: 'gamingdeputy-haze-guide', title: 'Gaming Deputy – Haze guide', url: 'https://www.gamingdeputy.com/france/monster-hunter-outlanders-haze-guide/', asOf: '2026-11-01' },
];

const ELEMENT_WORDS: Record<string, string> = {
  'Lửa': 'fire', 'Nước': 'water', 'Sấm': 'thunder', 'Băng': 'ice', 'Rồng': 'dragon',
};
const DAMAGE_UP_ELEMENT: Record<string, string> = {
  'fire-damage-up': 'fire', 'water-damage-up': 'water', 'thunder-damage-up': 'thunder',
  'ice-damage-up': 'ice', 'dragon-damage-up': 'dragon',
};
const INK_BY_ELEMENT: Record<string, string> = {
  fire: 'Ink of Flames', water: 'Ink of Water', thunder: 'Ink of Thunder',
  ice: 'Ink of Frost', dragon: 'Ink of Dragon', all: 'Ink of Might',
};
const ARMOR_SLOTS = ['head', 'chest', 'arms', 'waist', 'legs'] as const;
const CLASS_SLUGS: Record<string, string> = {
  Assault: 'assault', Disruptor: 'disruptor', Support: 'support', 'Mọi class': 'all',
};

// ---------------------------------------------------------------------------
// SQL helpers
// ---------------------------------------------------------------------------
type I18n = { vi: string; en?: string };
const q = (v: string | null | undefined): string => (v == null ? 'NULL' : `'${v.replace(/'/g, "''")}'`);
const num = (v: number | null | undefined): string => (v == null ? 'NULL' : String(v));
const bool = (v: boolean): string => (v ? 'true' : 'false');
const json = (v: unknown): string => (v == null ? 'NULL' : `${q(JSON.stringify(v))}::jsonb`);
const i18n = (vi: string | null | undefined, en?: string): string =>
  vi ? json(en ? ({ vi, en } satisfies I18n) : ({ vi } satisfies I18n)) : 'NULL';
const ref = (table: string, slug: string | null | undefined): string =>
  slug == null ? 'NULL' : `(SELECT id FROM public.${table} WHERE slug = ${q(slug)})`;
const PATCH_ID = `(SELECT id FROM public.game_patches WHERE version = ${q(PATCH.version)})`;

// ---------------------------------------------------------------------------
// Parse
// ---------------------------------------------------------------------------
const ROMAN = /\s(I|II|III|IV|V|VI|VII|VIII|IX|X)$/;

interface Weapon {
  slug: string; name: string; type: string; element: string | null;
  elementValue: number | null; affinity: number | null; rank: string | null;
  attributes: Record<string, unknown>;
}
interface Armor { slug: string; name: string; slot: string; setName: string | null; rank: string | null }
interface Skill { slug: string; name: string; isCore: boolean; isSet: boolean; maxLevel: number; description: I18n | null }

function parseWeapon(raw: string, type: string): { weapon: Weapon; extra: string | null } {
  const m = raw.match(/^(.*?)\s*\(([^)]*)\)\s*(.*)$/);
  const name = (m ? m[1]! : raw).trim();
  const stats = m ? m[2]! : '';
  const extra = m && m[3] ? m[3].replace(/^[–-]\s*/, '').trim() || null : null;
  const weapon: Weapon = {
    slug: slugify(name), name, type, element: null, elementValue: null, affinity: null,
    rank: name.match(ROMAN)?.[1] ?? null, attributes: {},
  };
  const ammo: string[] = [];
  for (const part of stats.split(/[,;]/).map((s) => s.trim()).filter(Boolean)) {
    const el = part.match(/^(Lửa|Nước|Sấm|Băng|Rồng)(?:\s+(\d+))?$/);
    const aff = part.match(/^Affinity\s+([−-]?)([\d.]+)%$/);
    if (el) {
      weapon.element = ELEMENT_WORDS[el[1]!] ?? null;
      weapon.elementValue = el[2] ? Number(el[2]) : null;
    } else if (aff) {
      weapon.affinity = Number(aff[2]) * (aff[1] ? -1 : 1);
    } else if (/×\d+/.test(part)) {
      ammo.push(part);
    } else {
      weapon.attributes.note = part;
    }
  }
  if (ammo.length) weapon.attributes.ammo = ammo;
  return { weapon, extra };
}

function parseArmor(raw: string, slot: string): Armor | null {
  if (!raw || raw.startsWith('(')) return null;
  const name = raw.trim();
  const rank = name.match(ROMAN)?.[1] ?? null;
  const base = rank ? name.replace(ROMAN, '') : name;
  const words = base.split(' ');
  const setName = words.length > 1 ? words.slice(0, -1).join(' ') : null;
  return { slug: slugify(name), name, slot, setName, rank };
}

function parseSkill(raw: string): { name: string; level: number | null; isSet: boolean } {
  const set = raw.match(/^(.*?)\s*\(set\)$/);
  if (set) return { name: set[1]!.trim(), level: null, isSet: true };
  const lv = raw.match(/^(.*?)\s+(\d+)$/);
  if (lv) return { name: lv[1]!.trim(), level: Number(lv[2]), isSet: false };
  return { name: raw.trim(), level: null, isSet: false };
}

/** "Kojiro (S): hiệu ứng. Aryo (S): hiệu ứng." → [{name, tier, note, effect}] */
export function parseBuddies(raw: string | undefined): { name: string; tier: string; note: string | null; effect: string | null }[] {
  if (!raw) return [];
  const head = /([A-Z][A-Za-z'’]*(?:\s[A-Z][A-Za-z'’]*)*)\s*\(([^)]*?)\b(SS|S|A|B|C)\)/g;
  const marks: { name: string; tier: string; note: string | null; start: number; end: number }[] = [];
  for (let m = head.exec(raw); m; m = head.exec(raw)) {
    const note = m[2]!.replace(/[,\s]+$/, '').trim();
    marks.push({ name: m[1]!, tier: m[3]!, note: note || null, start: m.index, end: m.index + m[0].length });
  }
  return marks.map((mk, i) => {
    const tail = raw.slice(mk.end, marks[i + 1]?.start ?? raw.length).replace(/^\s*:\s*/, '').trim();
    return { name: mk.name, tier: mk.tier, note: mk.note, effect: tail.replace(/^\.$/, '') || null };
  });
}

function kitKind(title: string): string {
  if (/^Ultimate/i.test(title)) return 'ultimate';
  if (/^Squadmate/i.test(title)) return 'squadmate';
  if (/^Co-?op/i.test(title)) return 'coop';
  if (/^Core Passive/i.test(title)) return 'passive';
  const sk = title.match(/^Skill\s+(\d)/i);
  if (sk) return `skill${sk[1]}`;
  return 'note';
}

function weaponTypeForBuild(c: SeedCharacter, b: SeedBuild): string {
  if (c.w !== 'Mọi vũ khí') return c.wg;
  if (/^HBG/i.test(b.n)) return 'hbg';
  if (/^Bow/i.test(b.n)) return 'bow';
  if (/^Long Sword/i.test(b.n)) return 'ls';
  if (/^Great Sword/i.test(b.n)) return 'gs';
  if (/^Dual Blades/i.test(b.n)) return 'db';
  if (/^Hammer/i.test(b.n)) return 'hammer';
  if (/^Lance/i.test(b.n)) return 'lance';
  if (/^Charge Blade/i.test(b.n)) return 'cb';
  return c.wg;
}

// ---------------------------------------------------------------------------
// Build SQL
// ---------------------------------------------------------------------------
export interface SeedSlugs {
  characters: string[];
  weapons: string[];
  armor: string[];
  visages: string[];
  buddies: string[];
}

export function buildSeedSql(data: SeedData): { sql: string; stats: Record<string, number>; slugs: SeedSlugs } {
  const skills = new Map<string, Skill>();
  const weapons = new Map<string, Weapon>();
  const armors = new Map<string, Armor>();
  const buddies = new Map<string, { slug: string; name: string; tier: string; effect: string | null }>();
  const visages = new Map<string, { slug: string; name: string; slot: string; note: string | null }>();

  for (const s of data.armorSkills) {
    skills.set(slugify(s.name), {
      slug: slugify(s.name), name: s.name, isCore: s.isCore, isSet: false, maxLevel: 7,
      description: s.description.vi ? { vi: s.description.vi, ...(s.description.en ? { en: s.description.en } : {}) } : null,
    });
  }

  const addVisage = (name: string, slot: string, note: string | null = null) => {
    const slug = slugify(name);
    if (!visages.has(slug)) visages.set(slug, { slug, name, slot, note });
    return slug;
  };
  addVisage('Kushala Daora', 'core');
  addVisage("Kushala Daora's Tempest", 'core', 'Liên quan Kushala Daora – cần xác minh ô và hiệu ứng.');
  for (const ink of Object.values(INK_BY_ELEMENT)) addVisage(ink, 'set4');

  const out: string[] = [];
  const emit = (s: string) => out.push(s);

  // ---- characters (thu thập thư viện trước) ----
  interface BuildRow {
    character: string; slug: string; ord: number; build: SeedBuild; target: 'normal' | 'radiant';
    element: string | null; weaponSlug: string | null; weaponLabel: string | null; weaponAlt: string | null;
    skills: { slug: string; level: number | null }[]; armor: (string | null)[];
    visages: { slot: string; slug: string; inferred: boolean }[];
  }
  const buildRows: BuildRow[] = [];
  const charBuddies: { character: string; buddy: string; note: string | null; ord: number }[] = [];

  for (const c of data.characters) {
    // Buddy
    parseBuddies(c.buddy).forEach((bd, i) => {
      const slug = slugify(bd.name);
      const prev = buddies.get(slug);
      if (!prev) buddies.set(slug, { slug, name: bd.name, tier: bd.tier, effect: bd.effect });
      else if (!prev.effect && bd.effect) prev.effect = bd.effect;
      const note = bd.note && /riêng/.test(bd.note) ? bd.note : null;
      charBuddies.push({ character: c.id, buddy: slug, note, ord: i });
    });

    c.builds.forEach((b, i) => {
      const type = weaponTypeForBuild(c, b);
      let weaponSlug: string | null = null;
      let weaponLabel: string | null = null;
      let weaponAlt: string | null = null;
      if (b.guess) {
        weaponLabel = b.w;
      } else {
        const { weapon, extra } = parseWeapon(b.w, type);
        weaponAlt = extra;
        const prev = weapons.get(weapon.slug);
        if (!prev) weapons.set(weapon.slug, weapon);
        else {
          prev.element ??= weapon.element;
          prev.elementValue ??= weapon.elementValue;
          prev.affinity ??= weapon.affinity;
          prev.attributes = { ...weapon.attributes, ...prev.attributes };
        }
        weaponSlug = weapon.slug;
      }

      const sk = b.s.map((raw) => {
        const p = parseSkill(raw);
        const slug = slugify(p.name);
        if (!skills.has(slug)) {
          skills.set(slug, { slug, name: p.name, isCore: false, isSet: p.isSet, maxLevel: p.isSet ? 1 : 7, description: null });
        } else if (p.isSet) {
          const s = skills.get(slug)!;
          s.isSet = true;
          s.maxLevel = 1;
        }
        return { slug, level: p.level };
      });

      const armor = ARMOR_SLOTS.map((slot, idx) => {
        const a = parseArmor(b.a[idx] ?? '', slot);
        if (!a) return null;
        if (!armors.has(a.slug)) armors.set(a.slug, a);
        return a.slug;
      });

      const target = /radiant/i.test(`${b.n} ${b.when}`) ? 'radiant' : 'normal';
      const dmgEl = sk.map((s) => DAMAGE_UP_ELEMENT[s.slug]).find(Boolean) ?? null;
      const element = dmgEl ?? (weaponSlug ? weapons.get(weaponSlug)?.element : null) ?? (c.el !== 'all' ? c.el : null);

      const vis: BuildRow['visages'] = [];
      if (c.vis && b.vis) {
        vis.push({ slot: 'core', slug: addVisage('Kushala Daora', 'core'), inferred: false });
        vis.push({ slot: 'set4', slug: addVisage(b.vis, 'set4'), inferred: false });
      } else {
        vis.push({ slot: 'set4', slug: addVisage(INK_BY_ELEMENT[element ?? c.el] ?? 'Ink of Might', 'set4'), inferred: true });
      }

      buildRows.push({
        character: c.id, slug: slugify(b.n), ord: i, build: b, target, element,
        weaponSlug, weaponLabel, weaponAlt, skills: sk, armor, visages: vis,
      });
    });
  }

  // ---- SQL ----
  emit(`-- File sinh tự động bởi scripts/seed.ts từ seed-data.json (${data.meta.asOf}). KHÔNG sửa tay.`);
  emit(`-- Chạy: npm run db:seed (hoặc supabase db reset).`);
  emit('BEGIN;');
  emit(`SET LOCAL audit.skip = 'on';`);
  emit('');

  emit('-- Patch');
  emit(`INSERT INTO public.game_patches (version, ord, season, title, status, released_on, published_at)
VALUES (${q(PATCH.version)}, ${PATCH.ord}, ${q(PATCH.season)}, ${i18n('Season 0 – nửa sau (Freya, Stylia)', 'Season 0 – second half (Freya, Stylia)')}, 'published', ${q(PATCH.releasedOn)}, now())
ON CONFLICT (version) DO UPDATE SET ord = EXCLUDED.ord, season = EXCLUDED.season, title = EXCLUDED.title;`);
  emit('');

  emit('-- Nguồn');
  emit(`INSERT INTO public.sources (slug, title, url, as_of) VALUES
${SOURCES.map((s) => `  (${q(s.slug)}, ${q(s.title)}, ${q(s.url)}, ${q(s.asOf)})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, url = EXCLUDED.url, as_of = EXCLUDED.as_of;`);
  emit('');

  emit('-- Skill trang bị');
  emit(`INSERT INTO public.armor_skills (slug, name, max_level, is_core, is_set_skill, description) VALUES
${[...skills.values()].map((s) => `  (${q(s.slug)}, ${q(s.name)}, ${s.maxLevel}, ${bool(s.isCore)}, ${bool(s.isSet)}, ${s.description ? json(s.description) : 'NULL'})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, is_core = EXCLUDED.is_core,
  is_set_skill = EXCLUDED.is_set_skill, max_level = EXCLUDED.max_level,
  description = coalesce(EXCLUDED.description, public.armor_skills.description);`);
  emit('');

  emit('-- Vũ khí');
  emit(`INSERT INTO public.weapons (slug, name, weapon_type_id, element_id, element_value, affinity, rank, attributes) VALUES
${[...weapons.values()].map((w) => `  (${q(w.slug)}, ${q(w.name)}, ${ref('weapon_types', w.type)}, ${ref('elements', w.element)}, ${num(w.elementValue)}, ${num(w.affinity)}, ${q(w.rank)}, ${json(w.attributes)})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, weapon_type_id = EXCLUDED.weapon_type_id,
  element_id = coalesce(EXCLUDED.element_id, public.weapons.element_id),
  element_value = coalesce(EXCLUDED.element_value, public.weapons.element_value),
  affinity = coalesce(EXCLUDED.affinity, public.weapons.affinity),
  rank = EXCLUDED.rank, attributes = public.weapons.attributes || EXCLUDED.attributes;`);
  emit('');

  emit('-- Giáp');
  emit(`INSERT INTO public.armor_pieces (slug, name, slot_id, set_name, rank) VALUES
${[...armors.values()].map((a) => `  (${q(a.slug)}, ${q(a.name)}, ${ref('armor_slots', a.slot)}, ${q(a.setName)}, ${q(a.rank)})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, slot_id = EXCLUDED.slot_id,
  set_name = EXCLUDED.set_name, rank = EXCLUDED.rank;`);
  emit('');

  emit('-- Visage');
  emit(`INSERT INTO public.visages (slug, name, slot_id, season, note) VALUES
${[...visages.values()].map((v) => `  (${q(v.slug)}, ${q(v.name)}, ${ref('visage_slots', v.slot)}, 'S0', ${i18n(v.note)})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, slot_id = EXCLUDED.slot_id, note = EXCLUDED.note;`);
  emit('');

  emit('-- Buddy');
  emit(`INSERT INTO public.buddies (slug, name, tier_id, effect, attributes) VALUES
${[...buddies.values()].map((b) => `  (${q(b.slug)}, ${q(b.name)}, ${ref('tiers', b.tier)}, ${i18n(b.effect)}, ${json({ source: 'grindnstrat-buddy-tier-list' })})`).join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, tier_id = EXCLUDED.tier_id,
  effect = coalesce(EXCLUDED.effect, public.buddies.effect);`);
  emit('');

  emit('-- Nhân vật');
  const charRows = data.characters.map((c, i) => {
    const clsMatch = c.cls.match(/^(\S+)(?:\s*\((.*)\))?$/);
    const clsSlug = CLASS_SLUGS[c.cls] ?? CLASS_SLUGS[clsMatch?.[1] ?? ''] ?? 'all';
    const classNote = CLASS_SLUGS[c.cls] ? null : clsMatch?.[2] ?? null;
    const release = c.sum.match(/\(v(\d+\.\d+\.\d+)\)/)?.[1] ?? null;
    const attrs: Record<string, unknown> = {};
    if (parseBuddies(c.buddy).length === 0 && c.buddy) attrs.buddy_note = { vi: c.buddy };
    return `  (${q(c.id)}, ${q(c.n)}, ${ref('rarities', c.r)}, ${ref('elements', c.el)}, ${ref('adv_classes', clsSlug)}, ` +
      `${c.w === 'Mọi vũ khí' ? 'NULL' : ref('weapon_types', c.wg)}, ${bool(c.w === 'Mọi vũ khí')}, ${i18n(classNote)}, ` +
      `${i18n(c.sum)}, ${i18n(c.insight)}, ${i18n(c.eqNote)}, ` +
      `${release ? `(SELECT id FROM public.game_patches WHERE version = ${q(release)})` : 'NULL'}, ${(i + 1) * 10}, ${json(attrs)})`;
  });
  emit(`INSERT INTO public.characters (slug, name, rarity_id, element_id, class_id, weapon_type_id, is_protagonist,
  class_note, summary, insight_note, equip_note, release_patch_id, sort, attributes) VALUES
${charRows.join(',\n')}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, rarity_id = EXCLUDED.rarity_id, element_id = EXCLUDED.element_id,
  class_id = EXCLUDED.class_id, weapon_type_id = EXCLUDED.weapon_type_id, is_protagonist = EXCLUDED.is_protagonist,
  class_note = EXCLUDED.class_note, summary = EXCLUDED.summary, insight_note = EXCLUDED.insight_note,
  equip_note = EXCLUDED.equip_note, release_patch_id = EXCLUDED.release_patch_id, sort = EXCLUDED.sort,
  attributes = public.characters.attributes || EXCLUDED.attributes;`);
  emit('');

  const charList = data.characters.map((c) => q(c.id)).join(', ');
  const charIds = `(SELECT id FROM public.characters WHERE slug IN (${charList}))`;
  emit('-- Xoá bản ghi gắn patch 1.0.9 cũ của seed để chạy lại được');
  emit(`DELETE FROM public.character_tiers WHERE valid_from_patch = ${PATCH_ID} AND character_id IN ${charIds};`);
  emit(`DELETE FROM public.kit_entries WHERE valid_from_patch = ${PATCH_ID} AND character_id IN ${charIds};`);
  emit(`DELETE FROM public.builds WHERE valid_from_patch = ${PATCH_ID} AND character_id IN ${charIds};`);
  emit(`DELETE FROM public.character_buddies WHERE character_id IN ${charIds};`);
  emit(`DELETE FROM public.teams WHERE valid_from_patch = ${PATCH_ID} AND slug IN (${data.teams.map((t) => q(slugify(t.n))).join(', ')});`);
  emit('');

  emit('-- Tier (gắn patch)');
  emit(`INSERT INTO public.character_tiers (character_id, tier_id, source_id, valid_from_patch) VALUES
${data.characters.map((c) => `  (${ref('characters', c.id)}, ${ref('tiers', c.tier)}, ${ref('sources', 'gamewith-tier-list')}, ${PATCH_ID})`).join(',\n')};`);
  emit('');

  emit('-- Kit');
  const kitRows = data.characters.flatMap((c) =>
    c.kit.map(([title, body], i) =>
      `  (${ref('characters', c.id)}, ${i}, ${q(kitKind(title))}, ${i18n(title)}, ${i18n(body)}, ${PATCH_ID})`));
  emit(`INSERT INTO public.kit_entries (character_id, ord, kind, title, body, valid_from_patch) VALUES
${kitRows.join(',\n')};`);
  emit('');

  emit('-- Buddy của nhân vật');
  emit(`INSERT INTO public.character_buddies (character_id, buddy_id, note, ord) VALUES
${charBuddies.map((cb) => `  (${ref('characters', cb.character)}, ${ref('buddies', cb.buddy)}, ${i18n(cb.note)}, ${cb.ord})`).join(',\n')};`);
  emit('');

  emit('-- Build + skill + giáp + visage');
  for (const r of buildRows) {
    const b = r.build;
    const attrs: Record<string, unknown> = {};
    if (r.weaponAlt) attrs.weapon_alt = { vi: r.weaponAlt };
    const parts: string[] = [];
    parts.push(`WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES (${ref('characters', r.character)}, ${q(r.slug)}, ${r.ord}, ${i18n(b.n)}, ${i18n(b.when)}, ${i18n(b.why)}, ${q(r.target)}, ${ref('elements', r.element)},
    ${ref('weapons', r.weaponSlug)}, ${i18n(r.weaponLabel)}, ${bool(!!b.guess)}, ${b.guess ? 'NULL' : ref('sources', 'gamewith-best-builds')}, ${PATCH_ID}, ${json(attrs)})
  RETURNING id
)`);
    if (r.skills.length) {
      parts.push(`, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
${r.skills.map((s, i) => `    (${q(s.slug)}, ${num(s.level)}, ${i})`).join(',\n')}
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)`);
    }
    const armor = r.armor.map((slug, i) => ({ slot: ARMOR_SLOTS[i]!, slug })).filter((a) => a.slug);
    if (armor.length) {
      parts.push(`, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, ${'sl'}.id, ap.id FROM b, (VALUES
${armor.map((a) => `    (${q(a.slot)}, ${q(a.slug)})`).join(',\n')}
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)`);
    }
    parts.push(`INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
${r.visages.map((v) => `  (${q(v.slot)}, ${q(v.slug)}, ${bool(v.inferred)})`).join(',\n')}
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;`);
    emit(`-- ${r.character} / ${r.slug}`);
    emit(parts.join('\n'));
  }
  emit('');

  emit('-- Team');
  data.teams.forEach((t, i) => {
    if (!t.m[0]) throw new Error(`Team "${t.n}" thiếu MAIN (m[0])`);
    emit(`WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES (${q(slugify(t.n))}, ${i18n(t.n)}, ${ref('elements', t.el)}, ${bool(/^F2P/i.test(t.n))}, ${i18n(t.t)}, ${i18n(t.s)}, ${i}, ${PATCH_ID}, ${json({ source: 'gamewith-best-team' })})
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
${t.m.map((m, s) => `  (${s + 1}, ${q(m)}, ${bool(s === 0)})`).join(',\n')}
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;`);
  });
  emit('');
  emit('COMMIT;');

  return {
    slugs: {
      characters: data.characters.map((c) => c.id),
      weapons: [...weapons.keys()].sort(),
      armor: [...armors.keys()].sort(),
      visages: [...visages.keys()],
      buddies: [...buddies.keys()].sort(),
    },
    sql: out.join('\n') + '\n',
    stats: {
      characters: data.characters.length,
      builds: buildRows.length,
      teams: data.teams.length,
      skills: skills.size,
      weapons: weapons.size,
      armor: armors.size,
      visages: visages.size,
      buddies: buddies.size,
    },
  };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
async function main() {
  const data = JSON.parse(readFileSync(resolve(ROOT, 'seed-data.json'), 'utf8')) as SeedData;
  const { sql, stats } = buildSeedSql(data);
  const outFile = resolve(ROOT, 'supabase/seed.sql');
  writeFileSync(outFile, sql);
  console.log(`✔ Đã sinh ${outFile}`);
  console.table(stats);

  if (process.argv.includes('--apply')) {
    const { config } = await import('dotenv');
    config({ path: resolve(ROOT, '.env.local') });
    config({ path: resolve(ROOT, '.env') });
    const url = process.env.SUPABASE_DB_URL ?? 'postgresql://postgres:postgres@127.0.0.1:54322/postgres';
    const { default: pg } = await import('pg');
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      await client.query(sql);
      console.log(`✔ Đã seed vào ${url.replace(/:[^:@/]+@/, ':****@')}`);
    } finally {
      await client.end();
    }
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
