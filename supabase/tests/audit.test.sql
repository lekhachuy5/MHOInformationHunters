-- pgTAP: audit log + RLS phủ mọi bảng (SPECS 5.6, DOCUMENTATION 5.1)
BEGIN;
CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;
SET search_path = public, extensions;

SELECT plan(8);

-- Mọi bảng nội dung phải có trigger audit + RLS (bảng mới quên gắn sẽ làm test này đỏ)
SELECT is_empty(
  $$SELECT c.relname::text FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r'
      AND NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = c.oid AND t.tgname = 'audit_log_change')$$,
  'mọi bảng public có trigger audit_log_change');

SELECT is_empty(
  $$SELECT c.relname::text FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname IN ('public', 'audit') AND c.relkind = 'r' AND NOT c.relrowsecurity$$,
  'mọi bảng bật RLS');

-- Fixture
INSERT INTO auth.users (id, email) VALUES ('22222222-0000-0000-0000-00000000000a', 'audit-admin@test.local');
UPDATE public.profiles SET role = 'admin', display_name = 'Tester'
 WHERE id = '22222222-0000-0000-0000-00000000000a';

SET LOCAL ROLE authenticated;
SELECT set_config('request.jwt.claims', '{"sub":"22222222-0000-0000-0000-00000000000a","role":"authenticated"}', true);
SELECT set_config('request.headers', '{"x-change-reason":"test%20l%C3%BD%20do"}', true);

UPDATE public.characters SET summary = '{"vi":"Tóm tắt thử"}' WHERE slug = 'midori';

SELECT is(
  (SELECT actor_name FROM public.audit_log WHERE table_name = 'characters' ORDER BY id DESC LIMIT 1),
  'Tester', 'audit ghi đúng người sửa');
SELECT is(
  (SELECT reason FROM public.audit_log WHERE table_name = 'characters' ORDER BY id DESC LIMIT 1),
  'test lý do', 'audit ghi lý do từ header x-change-reason (giải mã UTF-8)');
SELECT is(
  (SELECT changed_fields FROM public.audit_log WHERE table_name = 'characters' ORDER BY id DESC LIMIT 1),
  ARRAY['summary'], 'audit ghi đúng cột thay đổi');
SELECT is(
  (SELECT character_id FROM public.audit_log WHERE table_name = 'characters' ORDER BY id DESC LIMIT 1),
  (SELECT id FROM public.characters WHERE slug = 'midori'), 'audit gắn character_id');

-- UPDATE không đổi gì → không ghi
SELECT count(*) AS before_noop FROM public.audit_log \gset
UPDATE public.characters SET summary = summary WHERE slug = 'midori';
SELECT is((SELECT count(*) FROM public.audit_log), :before_noop::bigint, 'UPDATE không đổi gì thì không ghi log');

SELECT throws_ok(
  $$INSERT INTO audit.log (table_name, row_key, action) VALUES ('x', '{}', 'INSERT')$$,
  '42501', NULL, 'không ai ghi trực tiếp vào audit.log');
RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
