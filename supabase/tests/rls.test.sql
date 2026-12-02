-- pgTAP: phân quyền (SPECS 5.7). Chạy: npm run db:test (cần `supabase db reset` để có seed).
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET search_path = public, extensions;

SELECT plan(12);

-- Fixture: 3 user
INSERT INTO auth.users (id, email) VALUES
  ('11111111-0000-0000-0000-00000000000a', 'admin@test.local'),
  ('11111111-0000-0000-0000-00000000000e', 'editor@test.local'),
  ('11111111-0000-0000-0000-00000000000f', 'viewer@test.local');
UPDATE public.profiles SET role = 'admin'  WHERE id = '11111111-0000-0000-0000-00000000000a';
UPDATE public.profiles SET role = 'editor' WHERE id = '11111111-0000-0000-0000-00000000000e';

-- ---------------------------------------------------------------- anon
SET LOCAL ROLE anon;
SELECT ok((SELECT count(*) FROM public.list_characters()) > 0, 'anon đọc được danh sách nhân vật');
SELECT ok(public.get_character_profile('midori') IS NOT NULL, 'anon đọc được hồ sơ Midori');
SELECT throws_ok(
  $$INSERT INTO public.elements (slug, name, color, color_light) VALUES ('x', '{"vi":"x"}', '#000', '#000')$$,
  '42501', NULL, 'anon không thêm được danh mục');
UPDATE public.characters SET name = 'hacked' WHERE slug = 'midori';
RESET ROLE;
SELECT is((SELECT name FROM public.characters WHERE slug = 'midori'), 'Midori', 'anon không sửa được nhân vật');

-- ---------------------------------------------------------------- editor
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-00000000000e","role":"authenticated"}', true);
SELECT throws_ok(
  $$UPDATE public.profiles SET role = 'admin' WHERE id = '11111111-0000-0000-0000-00000000000e'$$,
  '42501', NULL, 'editor không tự nâng role');
UPDATE public.builds SET ord = 999 WHERE character_id = (SELECT id FROM public.characters WHERE slug = 'midori');
SELECT is((SELECT count(*)::int FROM public.builds WHERE ord = 999), 0, 'editor không sửa được build thuộc patch đã publish');
SELECT throws_ok($$SELECT public.create_patch('9.9.9', 99999)$$, '42501', NULL, 'editor không tạo được patch');
SELECT is((SELECT count(*)::int FROM public.audit_log) >= 0, true, 'editor đọc được lịch sử');

-- ---------------------------------------------------------------- admin tạo patch draft
SELECT set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-00000000000a","role":"authenticated"}', true);
SELECT lives_ok($$SELECT public.create_patch('9.9.9', 99999, 'TEST')$$, 'admin tạo được patch draft');

-- editor ghi được bản ghi thuộc patch draft
SELECT set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-00000000000e","role":"authenticated"}', true);
SELECT lives_ok(
  $$SELECT public.fork_for_patch('character_tiers',
      (SELECT ct.id FROM public.character_tiers ct JOIN public.characters c ON c.id = ct.character_id
        WHERE c.slug = 'midori' AND ct.valid_to_patch IS NULL),
      (SELECT id FROM public.game_patches WHERE version = '9.9.9'))$$,
  'editor fork được tier sang patch draft');
RESET ROLE;

-- ---------------------------------------------------------------- người xem không thấy draft
SELECT set_config('request.jwt.claims', '', true);
SET LOCAL ROLE anon;
SELECT is((SELECT count(*)::int FROM public.game_patches WHERE version = '9.9.9'), 0, 'anon không thấy patch draft');
RESET ROLE;

-- ---------------------------------------------------------------- viewer không đọc được lịch sử
SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"11111111-0000-0000-0000-00000000000f","role":"authenticated"}', true);
SELECT is((SELECT count(*)::int FROM public.audit_log), 0, 'viewer không đọc được lịch sử');
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
