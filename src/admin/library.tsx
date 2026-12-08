/**
 * Màn Thư viện (SPECS 8.2): skill, vũ khí, giáp, visage, buddy, nguồn.
 * Editor thêm/sửa; admin xoá – bị chặn nếu đang dùng (liệt kê nơi dùng).
 * Màn Danh mục (admin): hệ, loại vũ khí, class, ô giáp, ô visage, độ hiếm, tier.
 */
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CrudTable, type FieldDef, type UsageCheck } from './crud';
import { lookupName, useLookups } from './data';
import { Notice, PageHeader, Tabs, useA } from './ui';

type LibKey = 'armor_skills' | 'weapons' | 'armor_pieces' | 'visages' | 'buddies' | 'sources';

const LIB_KEYS: LibKey[] = ['armor_skills', 'weapons', 'armor_pieces', 'visages', 'buddies', 'sources'];

export function LibraryScreen() {
  const { a, lang } = useA();
  const { data: lk } = useLookups();
  // Tab nằm trên URL (?tab=sources) để màn khác dẫn thẳng tới đây
  const [params, setParams] = useSearchParams();
  const tab: LibKey = LIB_KEYS.includes(params.get('tab') as LibKey) ? (params.get('tab') as LibKey) : 'armor_skills';
  const setTab = (k: LibKey) => setParams(k === 'armor_skills' ? {} : { tab: k }, { replace: true });

  const configs: Record<LibKey, { label: string; fields: FieldDef[]; usage: UsageCheck[]; nameKey?: string }> = {
    armor_skills: {
      label: a('Skill', 'Skills'),
      fields: [
        { key: 'name', label: a('Tên (tiếng Anh như trong game)', 'Name (English, as in game)'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text', list: true },
        { key: 'max_level', label: 'Max level', kind: 'number', list: true },
        { key: 'is_core', label: a('Skill lõi', 'Core skill'), kind: 'bool', list: true },
        { key: 'is_set_skill', label: a('Skill set (không có level)', 'Set skill (no level)'), kind: 'bool', list: true },
        { key: 'description', label: a('Mô tả', 'Description'), kind: 'i18nMulti', list: true },
      ],
      usage: [
        { table: 'build_skills', column: 'skill_id', label: 'build' },
        { table: 'armor_piece_skills', column: 'skill_id', label: a('món giáp', 'armor pieces') },
      ],
    },
    weapons: {
      label: a('Vũ khí', 'Weapons'),
      fields: [
        { key: 'image_path', label: a('Ảnh', 'Image'), kind: 'image', folder: 'weapons', list: true },
        { key: 'name', label: a('Tên', 'Name'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text' },
        { key: 'weapon_type_id', label: a('Loại', 'Type'), kind: 'lookup', lookup: 'weapon_types', required: true, list: true },
        { key: 'element_id', label: a('Hệ', 'Element'), kind: 'lookup', lookup: 'elements', list: true },
        { key: 'rank', label: a('Bậc', 'Rank'), kind: 'text', hint: 'IV, VI…', list: true },
        { key: 'attack', label: 'ATK', kind: 'number', list: true },
        { key: 'element_value', label: a('Chỉ số hệ', 'Element value'), kind: 'number', list: true },
        { key: 'affinity', label: 'Affinity (%)', kind: 'number', list: true },
        { key: 'sharpness', label: 'Sharpness', kind: 'text' },
      ],
      usage: [{ table: 'builds', column: 'weapon_id', label: 'build' }],
    },
    armor_pieces: {
      label: a('Giáp', 'Armor'),
      fields: [
        { key: 'image_path', label: a('Ảnh', 'Image'), kind: 'image', folder: 'armor', list: true },
        { key: 'name', label: a('Tên', 'Name'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text' },
        { key: 'slot_id', label: a('Ô', 'Slot'), kind: 'lookup', lookup: 'armor_slots', required: true, list: true },
        { key: 'set_name', label: a('Bộ', 'Set'), kind: 'text', list: true },
        { key: 'rank', label: a('Bậc', 'Rank'), kind: 'text', list: true },
      ],
      usage: [{ table: 'build_armor', column: 'armor_piece_id', label: 'build' }],
    },
    visages: {
      label: 'Visage',
      fields: [
        { key: 'image_path', label: a('Ảnh', 'Image'), kind: 'image', folder: 'visages', list: true },
        { key: 'name', label: a('Tên', 'Name'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text' },
        { key: 'slot_id', label: a('Ô', 'Slot'), kind: 'lookup', lookup: 'visage_slots', required: true, list: true },
        { key: 'season', label: 'Season', kind: 'text', list: true },
        { key: 'note', label: a('Ghi chú / hiệu ứng', 'Note / effect'), kind: 'i18nMulti', list: true },
      ],
      usage: [{ table: 'build_visages', column: 'visage_id', label: 'build' }],
    },
    buddies: {
      label: 'Buddy',
      fields: [
        { key: 'image_path', label: a('Ảnh', 'Image'), kind: 'image', folder: 'buddies', list: true },
        { key: 'name', label: a('Tên', 'Name'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text' },
        { key: 'rarity_id', label: a('Độ hiếm', 'Rarity'), kind: 'lookup', lookup: 'rarities', list: true },
        { key: 'class_id', label: 'Class', kind: 'lookup', lookup: 'adv_classes' },
        { key: 'tier_id', label: 'Tier', kind: 'lookup', lookup: 'tiers', list: true },
        { key: 'effect', label: a('Hiệu ứng', 'Effect'), kind: 'i18nMulti', list: true },
      ],
      usage: [{ table: 'character_buddies', column: 'buddy_id', label: a('nhân vật', 'characters') }],
    },
    sources: {
      label: a('Nguồn', 'Sources'),
      nameKey: 'title',
      fields: [
        { key: 'title', label: a('Tiêu đề', 'Title'), kind: 'text', required: true, list: true },
        { key: 'slug', label: 'Slug', kind: 'text', list: true },
        { key: 'url', label: 'URL', kind: 'text', list: true },
        { key: 'as_of', label: a('Cập nhật ngày', 'As of'), kind: 'date', list: true },
        { key: 'attributes.sync', label: a('Dùng khi "Kiểm tra cập nhật"', 'Use in "Check for updates"'), kind: 'bool', list: true },
        {
          key: 'attributes.kind',
          label: a('Loại trang', 'Page kind'),
          kind: 'options',
          options: [
            { value: 'tier', label: 'Tier list' },
            { value: 'builds', label: 'Builds' },
          ],
        },
        {
          key: 'attributes.trust',
          label: a('Độ tin cậy', 'Trust'),
          kind: 'options',
          options: [
            { value: 'primary', label: a('Chính (đã xác nhận)', 'Primary (confirmed)') },
            { value: 'secondary', label: a('Phụ', 'Secondary') },
          ],
          hint: a('Tier chỉ lấy từ nguồn chính', 'Tiers are only taken from primary sources'),
        },
        {
          key: 'attributes.weapon',
          label: a('Loại vũ khí của trang build', 'Weapon type (build pages)'),
          kind: 'options',
          // Lấy từ Danh mục → Loại vũ khí: thêm loại mới ở đó là chọn được ngay
          options: (lk?.weapon_types ?? []).map((w) => ({ value: w.slug, label: `${lookupName(w, lang)} (${w.slug})` })),
          hint: a('Danh sách lấy từ Danh mục → Loại vũ khí', 'Options come from Lookups → Weapon types'),
        },
      ],
      usage: [
        { table: 'builds', column: 'source_id', label: 'build' },
        { table: 'character_tiers', column: 'source_id', label: 'tier' },
      ],
    },
  };
  const cfg = configs[tab];

  return (
    <div>
      <PageHeader title={a('Thư viện', 'Library')} sub={a('Editor thêm/sửa; chỉ admin xoá, và chỉ khi mục không còn được dùng.', 'Editors add/edit; only admins delete, and only unused items.')} />
      <Tabs value={tab} onChange={setTab} items={(Object.keys(configs) as LibKey[]).map((k) => ({ key: k, label: configs[k].label }))} />
      <CrudTable key={tab} table={tab} fields={cfg.fields} usage={cfg.usage} nameKey={cfg.nameKey} />
    </div>
  );
}

type LookupKey = 'elements' | 'weapon_types' | 'adv_classes' | 'armor_slots' | 'visage_slots' | 'rarities' | 'tiers';

export function LookupsScreen() {
  const { a } = useA();
  const [tab, setTab] = useState<LookupKey>('elements');
  const name: FieldDef = { key: 'name', label: a('Tên', 'Name'), kind: 'i18n', required: true, list: true };
  const slug: FieldDef = { key: 'slug', label: 'Slug', kind: 'text', required: true, list: true };
  const sort: FieldDef = { key: 'sort', label: a('Thứ tự', 'Sort'), kind: 'number', list: true };
  const configs: Record<LookupKey, { label: string; fields: FieldDef[] }> = {
    elements: {
      label: a('Hệ', 'Elements'),
      fields: [slug, name, { key: 'color', label: a('Màu', 'Color'), kind: 'color', list: true }, { key: 'color_light', label: a('Màu sáng', 'Light color'), kind: 'color', list: true }, sort],
    },
    weapon_types: { label: a('Loại vũ khí', 'Weapon types'), fields: [slug, name, { key: 'glyph', label: 'Glyph', kind: 'text', list: true }, sort] },
    adv_classes: { label: 'Class', fields: [slug, name, sort] },
    armor_slots: { label: a('Ô giáp', 'Armor slots'), fields: [slug, name, sort] },
    visage_slots: { label: a('Ô visage', 'Visage slots'), fields: [slug, name, sort] },
    rarities: { label: a('Độ hiếm', 'Rarities'), fields: [slug, sort] },
    tiers: { label: 'Tier', fields: [slug, sort, { key: 'color', label: a('Màu', 'Color'), kind: 'color', list: true }] },
  };
  const cfg = configs[tab];
  return (
    <div>
      <PageHeader title={a('Danh mục', 'Lookups')} sub={a('Thêm khi game ra hệ / loại vũ khí / class… mới.', 'Add entries when the game adds new elements, weapon types, classes…')} />
      <Tabs value={tab} onChange={setTab} items={(Object.keys(configs) as LookupKey[]).map((k) => ({ key: k, label: configs[k].label }))} />
      <CrudTable
        key={tab}
        table={tab}
        fields={cfg.fields}
        nameKey="slug"
        orderBy="sort"
        adminOnly
        intro={<Notice>{a('Đổi slug có thể làm hỏng liên kết và code dựa trên slug (vd. màu hệ, glyph). Chỉ thêm mới hoặc sửa tên/màu.', 'Changing a slug can break links and code that rely on it (element colors, glyphs). Prefer adding entries or editing names/colors.')}</Notice>}
      />
    </div>
  );
}
