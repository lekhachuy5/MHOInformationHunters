-- 0010 – khung dựng ảnh skin (chỉnh trong admin → Nhân vật → Skin → Căn khung)
-- character_skins.attributes.frame = { card: {scale,x,y}, hero: {scale,x,y}, tile: {...} } (tuỳ chọn)
-- list_media trả thêm "frame" để site dựng ảnh đúng như đã căn.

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
    'weapons', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.weapons WHERE image_path IS NOT NULL), '{}'::jsonb),
    'armor',   coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.armor_pieces WHERE image_path IS NOT NULL), '{}'::jsonb),
    'visages', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.visages WHERE image_path IS NOT NULL), '{}'::jsonb),
    'buddies', coalesce((SELECT jsonb_object_agg(slug, image_path) FROM public.buddies WHERE image_path IS NOT NULL), '{}'::jsonb)
  );
$$;

GRANT EXECUTE ON FUNCTION public.list_media() TO anon, authenticated;
