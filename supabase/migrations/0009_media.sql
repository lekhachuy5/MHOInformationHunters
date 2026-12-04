-- 0009 – ảnh upload từ admin (Supabase Storage)
-- Trước đây ảnh chỉ nằm trong repo (public/images, theo slug). Từ bản này editor upload ảnh ngay trong admin:
--   * bucket công khai "media" (WebP đã nén ở trình duyệt);
--   * cột image_path cho vũ khí / giáp / visage / buddy;
--   * bảng character_skins: mỗi nhân vật nhiều skin, skin mặc định là ảnh chính trên site.
-- Ảnh trong repo vẫn là phương án dự phòng khi chưa upload.

-- ---------------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('media', 'media', true, 5242880, ARRAY['image/webp', 'image/png', 'image/jpeg'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY media_read ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'media');
CREATE POLICY media_editor_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'media' AND public.is_editor());
CREATE POLICY media_editor_update ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'media' AND public.is_editor())
  WITH CHECK (bucket_id = 'media' AND public.is_editor());
CREATE POLICY media_editor_delete ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'media' AND public.is_editor());

-- ---------------------------------------------------------------------------
-- Ảnh cho thư viện (đường dẫn trong bucket media, vd "weapons/wyvern-blade-1733300000.webp")
-- ---------------------------------------------------------------------------
ALTER TABLE public.weapons      ADD COLUMN image_path text;
ALTER TABLE public.armor_pieces ADD COLUMN image_path text;
ALTER TABLE public.visages      ADD COLUMN image_path text;
ALTER TABLE public.buddies      ADD COLUMN image_path text;

-- ---------------------------------------------------------------------------
-- Skin nhân vật
-- ---------------------------------------------------------------------------
CREATE TABLE public.character_skins (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  character_id bigint NOT NULL REFERENCES public.characters (id) ON DELETE CASCADE,
  slug         text NOT NULL,
  name         jsonb NOT NULL CHECK (public.is_i18n(name)),
  image_path   text NOT NULL,                 -- ảnh toàn thân (portrait)
  icon_path    text,                          -- ảnh vuông (tuỳ chọn; thiếu thì cắt từ portrait)
  is_default   boolean NOT NULL DEFAULT false,
  obtain_note  jsonb CHECK (public.is_i18n(obtain_note)),
  sort         int NOT NULL DEFAULT 0,
  attributes   jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT character_skins_slug_unique UNIQUE (character_id, slug)
);
-- Mỗi nhân vật tối đa một skin mặc định
CREATE UNIQUE INDEX character_skins_one_default ON public.character_skins (character_id) WHERE is_default;
CREATE INDEX character_skins_char_idx ON public.character_skins (character_id, sort);

SELECT public._attach_updated_at('public.character_skins');
SELECT audit.attach('public.character_skins');

ALTER TABLE public.character_skins ENABLE ROW LEVEL SECURITY;
CREATE POLICY read_visible ON public.character_skins FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.characters c WHERE c.id = character_id));
CREATE POLICY editor_write ON public.character_skins FOR ALL TO authenticated
  USING (public.is_editor()) WITH CHECK (public.is_editor());

-- ---------------------------------------------------------------------------
-- Một request lấy mọi đường dẫn ảnh cho site công khai (RLS của từng bảng vẫn áp dụng)
-- ---------------------------------------------------------------------------
CREATE FUNCTION public.list_media()
RETURNS jsonb
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'skins', coalesce((
      SELECT jsonb_object_agg(c.slug, s.arr)
      FROM public.characters c
      JOIN LATERAL (
        SELECT jsonb_agg(jsonb_build_object(
                 'slug', k.slug, 'name', k.name, 'image', k.image_path, 'icon', k.icon_path,
                 'is_default', k.is_default, 'obtain_note', k.obtain_note)
               ORDER BY k.is_default DESC, k.sort, k.id) AS arr
        FROM public.character_skins k
        WHERE k.character_id = c.id
      ) s ON s.arr IS NOT NULL), '{}'::jsonb),
    'weapons', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.weapons WHERE image_path IS NOT NULL), '{}'::jsonb),
    'armor',   coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.armor_pieces WHERE image_path IS NOT NULL), '{}'::jsonb),
    'visages', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.visages WHERE image_path IS NOT NULL), '{}'::jsonb),
    'buddies', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.buddies WHERE image_path IS NOT NULL), '{}'::jsonb)
  );
$$;

GRANT EXECUTE ON FUNCTION public.list_media() TO anon, authenticated;
