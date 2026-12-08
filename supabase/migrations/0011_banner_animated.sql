-- 0011 – banner nền nhân vật + ảnh động / video
--  * Bucket media nhận thêm GIF, APNG, MP4, WebM; giới hạn 20 MB/file (video ngắn, ảnh động).
--  * characters.attributes.banner = { path, type: 'image' | 'video', x, y, dim } (đặt trong admin → Nhân vật → Skin & banner).
--  * list_media trả thêm "banners".

UPDATE storage.buckets
   SET file_size_limit = 20971520,
       allowed_mime_types = ARRAY['image/webp', 'image/png', 'image/jpeg', 'image/gif', 'image/apng', 'video/mp4', 'video/webm']
 WHERE id = 'media';

CREATE OR REPLACE FUNCTION public.list_media()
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
                 'is_default', k.is_default, 'obtain_note', k.obtain_note,
                 'frame', k.attributes -> 'frame')
               ORDER BY k.is_default DESC, k.sort, k.id) AS arr
        FROM public.character_skins k
        WHERE k.character_id = c.id
      ) s ON s.arr IS NOT NULL), '{}'::jsonb),
    'banners', coalesce((
      SELECT jsonb_object_agg(c.slug, c.attributes -> 'banner')
      FROM public.characters c
      WHERE c.attributes -> 'banner' ->> 'path' IS NOT NULL), '{}'::jsonb),
    'weapons', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.weapons WHERE image_path IS NOT NULL), '{}'::jsonb),
    'armor',   coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.armor_pieces WHERE image_path IS NOT NULL), '{}'::jsonb),
    'visages', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.visages WHERE image_path IS NOT NULL), '{}'::jsonb),
    'buddies', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.buddies WHERE image_path IS NOT NULL), '{}'::jsonb)
  );
$$;

GRANT EXECUTE ON FUNCTION public.list_media() TO anon, authenticated;
