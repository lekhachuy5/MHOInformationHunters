-- 0001 – extension, kiểu nội bộ, hàm dùng chung
-- SPECS 5.1–5.3. Kiểu ENUM chỉ dùng cho giá trị nội bộ cố định.

CREATE TYPE public.app_role     AS ENUM ('viewer', 'editor', 'admin');
CREATE TYPE public.patch_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE public.audit_action AS ENUM ('INSERT', 'UPDATE', 'DELETE');

-- Chuỗi song ngữ: jsonb {"vi": "...", "en": "..."}, bắt buộc có "vi".
CREATE FUNCTION public.is_i18n(value jsonb)
RETURNS boolean
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT value IS NULL
      OR (jsonb_typeof(value) = 'object' AND value ? 'vi' AND jsonb_typeof(value -> 'vi') = 'string');
$$;

COMMENT ON FUNCTION public.is_i18n(jsonb) IS 'CHECK cho cột song ngữ {vi, en}';

-- Trigger cột chung: updated_at + updated_by (SPECS 5.2).
CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  NEW.updated_by := auth.uid();
  RETURN NEW;
END;
$$;

-- Gắn trigger set_updated_at cho một bảng (dùng trong các migration sau).
CREATE FUNCTION public._attach_updated_at(tbl regclass)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  EXECUTE format(
    'CREATE TRIGGER set_updated_at BEFORE INSERT OR UPDATE ON %s
       FOR EACH ROW EXECUTE FUNCTION public.set_updated_at()', tbl);
END;
$$;

-- Tạo slug theo quy tắc SPECS 6: chữ thường → bỏ dấu nháy → ký tự khác chữ/số thành '-' → bỏ '-' đầu/cuối.
-- Bỏ dấu tiếng Việt trước để slug là ASCII (đ → d).
CREATE FUNCTION public.slugify(value text)
RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE
AS $$
  SELECT trim(BOTH '-' FROM regexp_replace(
           regexp_replace(
             translate(lower(normalize(value, NFD)), 'đ', 'd'),
             '[̀-ͯ"''’]', '', 'g'),
           '[^a-z0-9]+', '-', 'g'));
$$;
