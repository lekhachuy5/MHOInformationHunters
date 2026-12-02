-- 0007 – RPC: site public, patch (draft/fork/publish), lưu build/team, hoàn tác
-- SPECS 5.5, 5.6, 5.8, 8.2

-- ===========================================================================
-- Tiện ích
-- ===========================================================================

-- p_patch NULL = patch hiện tại. RLS của game_patches áp dụng: người xem
-- không resolve được patch draft, editor thì được (để xem trước).
CREATE FUNCTION public.resolve_patch(p_patch text DEFAULT NULL)
RETURNS bigint
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN p_patch IS NULL THEN (SELECT id FROM public.current_patch)
    ELSE (SELECT id FROM public.game_patches WHERE version = p_patch)
  END;
$$;

-- Tên hiển thị của user (profiles bị RLS chặn với editor khi đọc người khác).
CREATE FUNCTION public.profile_display_name(p_user uuid)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT display_name FROM public.profiles WHERE id = p_user;
$$;

CREATE FUNCTION public._element_json(p_id bigint)
RETURNS jsonb
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT jsonb_build_object('slug', e.slug, 'name', e.name, 'color', e.color, 'color_light', e.color_light)
  FROM public.elements e WHERE e.id = p_id;
$$;

-- ===========================================================================
-- Site public (STABLE, SECURITY INVOKER → RLS vẫn áp dụng)
-- ===========================================================================

CREATE FUNCTION public.list_characters(p_patch text DEFAULT NULL)
RETURNS TABLE (
  id                  bigint,
  slug                text,
  name                text,
  rarity              text,
  element             text,
  element_name        jsonb,
  element_color       text,
  element_color_light text,
  adv_class           text,
  class_name          jsonb,
  weapon_type         text,
  weapon_name         jsonb,
  weapon_glyph        text,
  is_protagonist      boolean,
  tier                text,
  tier_sort           int,
  tier_color          text,
  summary             jsonb,
  sort                int
)
LANGUAGE sql STABLE
SET search_path = public
AS $$
  WITH p AS (SELECT public.resolve_patch(p_patch) AS id)
  SELECT c.id, c.slug, c.name, r.slug, e.slug, e.name, e.color, e.color_light,
         ac.slug, ac.name, wt.slug, wt.name, wt.glyph, c.is_protagonist,
         t.slug, t.sort, t.color, c.summary, c.sort
  FROM p
  JOIN public.characters c ON true
  JOIN public.rarities r     ON r.id = c.rarity_id
  JOIN public.elements e     ON e.id = c.element_id
  JOIN public.adv_classes ac ON ac.id = c.class_id
  LEFT JOIN public.weapon_types wt ON wt.id = c.weapon_type_id
  LEFT JOIN LATERAL (
    SELECT ti.slug, ti.sort, ti.color
    FROM public.character_tiers ct
    JOIN public.tiers ti ON ti.id = ct.tier_id
    WHERE ct.character_id = c.id
      AND public.visible_at(ct.valid_from_patch, ct.valid_to_patch, p.id)
    LIMIT 1
  ) t ON true
  WHERE p.id IS NOT NULL
    AND (c.release_patch_id IS NULL OR public.patch_ord(c.release_patch_id) <= public.patch_ord(p.id))
  ORDER BY t.sort NULLS LAST, c.sort, c.name;
$$;

-- Thời điểm sửa gần nhất của một nhân vật (từ audit; ẩn thay đổi thuộc patch draft với người xem).
CREATE FUNCTION public.character_last_change(p_character_id bigint)
RETURNS jsonb
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public, audit
AS $$
  SELECT jsonb_build_object('at', l.at, 'patch', gp.version)
  FROM audit.log l
  LEFT JOIN public.game_patches gp ON gp.id = l.patch_id
  WHERE l.character_id = p_character_id
    AND (gp.status IS DISTINCT FROM 'draft' OR public.is_editor())
  ORDER BY l.at DESC
  LIMIT 1;
$$;

CREATE FUNCTION public._build_json(p_build_id bigint)
RETURNS jsonb
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'id', b.id,
    'slug', b.slug,
    'ord', b.ord,
    'name', b.name,
    'when_to_use', b.when_to_use,
    'rationale', b.rationale,
    'target', b.target,
    'element', public._element_json(b.element_id),
    'is_inferred', b.is_inferred,
    'weapon_label', b.weapon_label,
    'attributes', b.attributes,
    'updated_at', b.updated_at,
    'valid_from_patch', b.valid_from_patch,
    'weapon', (
      SELECT jsonb_build_object(
        'slug', w.slug, 'name', w.name, 'rank', w.rank,
        'attack', w.attack, 'element_value', w.element_value, 'affinity', w.affinity,
        'sharpness', w.sharpness, 'attributes', w.attributes,
        'type', jsonb_build_object('slug', wt.slug, 'name', wt.name, 'glyph', wt.glyph),
        'element', public._element_json(w.element_id))
      FROM public.weapons w JOIN public.weapon_types wt ON wt.id = w.weapon_type_id
      WHERE w.id = b.weapon_id),
    'skills', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'slug', s.slug, 'name', s.name, 'level', bs.level, 'max_level', s.max_level,
               'is_core', s.is_core, 'is_set_skill', s.is_set_skill, 'description', s.description)
             ORDER BY bs.ord, s.name)
      FROM public.build_skills bs JOIN public.armor_skills s ON s.id = bs.skill_id
      WHERE bs.build_id = b.id), '[]'::jsonb),
    'armor', (
      SELECT jsonb_agg(jsonb_build_object(
               'slot', sl.slug, 'slot_name', sl.name,
               'piece', CASE WHEN ap.id IS NULL THEN NULL ELSE
                 jsonb_build_object('slug', ap.slug, 'name', ap.name, 'rank', ap.rank, 'set_name', ap.set_name) END)
             ORDER BY sl.sort)
      FROM public.armor_slots sl
      LEFT JOIN public.build_armor ba ON ba.slot_id = sl.id AND ba.build_id = b.id
      LEFT JOIN public.armor_pieces ap ON ap.id = ba.armor_piece_id),
    'visages', (
      SELECT jsonb_agg(jsonb_build_object(
               'slot', vs.slug, 'slot_name', vs.name,
               'is_inferred', coalesce(bv.is_inferred, false),
               'visage', CASE WHEN v.id IS NULL THEN NULL ELSE
                 jsonb_build_object('slug', v.slug, 'name', v.name, 'note', v.note) END)
             ORDER BY vs.sort)
      FROM public.visage_slots vs
      LEFT JOIN public.build_visages bv ON bv.slot_id = vs.id AND bv.build_id = b.id
      LEFT JOIN public.visages v ON v.id = bv.visage_id),
    'source', (
      SELECT jsonb_build_object('title', so.title, 'url', so.url, 'as_of', so.as_of)
      FROM public.sources so WHERE so.id = b.source_id)
  )
  FROM public.builds b
  WHERE b.id = p_build_id;
$$;

CREATE FUNCTION public.get_character_profile(p_slug text, p_patch text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql STABLE
SET search_path = public
AS $$
DECLARE
  v_patch bigint := public.resolve_patch(p_patch);
  v_c     public.characters;
  v_order text[];
  v_idx   int;
BEGIN
  IF v_patch IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT * INTO v_c FROM public.characters WHERE slug = p_slug;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT array_agg(l.slug ORDER BY l.ordinality) INTO v_order
  FROM public.list_characters(p_patch) WITH ORDINALITY AS l;
  v_idx := array_position(v_order, p_slug);

  RETURN jsonb_build_object(
    'patch', (SELECT jsonb_build_object('id', id, 'version', version, 'status', status, 'season', season)
              FROM public.game_patches WHERE id = v_patch),
    'character', jsonb_build_object(
      'id', v_c.id,
      'slug', v_c.slug,
      'name', v_c.name,
      'rarity', (SELECT slug FROM public.rarities WHERE id = v_c.rarity_id),
      'element', public._element_json(v_c.element_id),
      'class', (SELECT jsonb_build_object('slug', slug, 'name', name) FROM public.adv_classes WHERE id = v_c.class_id),
      'class_note', v_c.class_note,
      'weapon_type', (SELECT jsonb_build_object('slug', slug, 'name', name, 'glyph', glyph)
                      FROM public.weapon_types WHERE id = v_c.weapon_type_id),
      'is_protagonist', v_c.is_protagonist,
      'summary', v_c.summary,
      'obtain_note', v_c.obtain_note,
      'insight_note', v_c.insight_note,
      'equip_note', v_c.equip_note,
      'attributes', v_c.attributes,
      'release_patch', (SELECT version FROM public.game_patches WHERE id = v_c.release_patch_id)
    ),
    'tier', (
      SELECT jsonb_build_object('slug', ti.slug, 'color', ti.color, 'note', ct.note,
               'source', (SELECT jsonb_build_object('title', so.title, 'url', so.url, 'as_of', so.as_of)
                          FROM public.sources so WHERE so.id = ct.source_id))
      FROM public.character_tiers ct JOIN public.tiers ti ON ti.id = ct.tier_id
      WHERE ct.character_id = v_c.id AND public.visible_at(ct.valid_from_patch, ct.valid_to_patch, v_patch)
      LIMIT 1),
    'kit', coalesce((
      SELECT jsonb_agg(jsonb_build_object('kind', k.kind, 'title', k.title, 'body', k.body) ORDER BY k.ord)
      FROM public.kit_entries k
      WHERE k.character_id = v_c.id AND public.visible_at(k.valid_from_patch, k.valid_to_patch, v_patch)
    ), '[]'::jsonb),
    'builds', coalesce((
      SELECT jsonb_agg(public._build_json(b.id) ORDER BY b.ord, b.id)
      FROM public.builds b
      WHERE b.character_id = v_c.id AND public.visible_at(b.valid_from_patch, b.valid_to_patch, v_patch)
    ), '[]'::jsonb),
    'buddies', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'slug', bu.slug, 'name', bu.name, 'tier', ti.slug, 'effect', bu.effect, 'note', cb.note)
             ORDER BY cb.ord)
      FROM public.character_buddies cb
      JOIN public.buddies bu ON bu.id = cb.buddy_id
      LEFT JOIN public.tiers ti ON ti.id = bu.tier_id
      WHERE cb.character_id = v_c.id
    ), '[]'::jsonb),
    'prev', CASE WHEN v_idx > 1 THEN v_order[v_idx - 1] END,
    'next', CASE WHEN v_idx < array_length(v_order, 1) THEN v_order[v_idx + 1] END,
    'last_change', public.character_last_change(v_c.id)
  );
END;
$$;

-- Team chứa nhân vật (p_slug NULL = mọi team) ở một patch.
CREATE FUNCTION public.list_teams_for(p_slug text DEFAULT NULL, p_patch text DEFAULT NULL)
RETURNS jsonb
LANGUAGE sql STABLE
SET search_path = public
AS $$
  WITH p AS (SELECT public.resolve_patch(p_patch) AS id)
  SELECT coalesce(jsonb_agg(jsonb_build_object(
           'id', t.id, 'slug', t.slug, 'name', t.name, 'is_f2p', t.is_f2p,
           'note', t.note, 'swaps', t.swaps, 'ord', t.ord,
           'element', public._element_json(t.element_id),
           'members', (
             SELECT jsonb_agg(jsonb_build_object(
                      'slot', tm.slot, 'is_main', tm.is_main, 'note', tm.note,
                      'character', CASE WHEN c.id IS NULL THEN NULL ELSE jsonb_build_object(
                        'slug', c.slug, 'name', c.name,
                        'rarity', (SELECT slug FROM public.rarities WHERE id = c.rarity_id),
                        'element', public._element_json(c.element_id),
                        'class', (SELECT slug FROM public.adv_classes WHERE id = c.class_id),
                        'weapon_glyph', (SELECT glyph FROM public.weapon_types WHERE id = c.weapon_type_id)) END)
                    ORDER BY tm.slot)
             FROM public.team_members tm
             LEFT JOIN public.characters c ON c.id = tm.character_id
             WHERE tm.team_id = t.id))
         ORDER BY t.ord, t.id), '[]'::jsonb)
  FROM p
  JOIN public.teams t ON public.visible_at(t.valid_from_patch, t.valid_to_patch, p.id)
  WHERE p.id IS NOT NULL
    AND (p_slug IS NULL OR EXISTS (
      SELECT 1 FROM public.team_members tm JOIN public.characters c ON c.id = tm.character_id
      WHERE tm.team_id = t.id AND c.slug = p_slug));
$$;

-- Tóm tắt thay đổi của một patch so với patch published liền trước.
-- Tính từ dữ liệu gắn patch (tier, build, team) + ghi chú patch.
CREATE FUNCTION public.patch_changes(p_version text)
RETURNS jsonb
LANGUAGE plpgsql STABLE
SET search_path = public
AS $$
DECLARE
  v_p    public.game_patches;
  v_prev public.game_patches;
BEGIN
  SELECT * INTO v_p FROM public.game_patches WHERE version = p_version;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  SELECT * INTO v_prev FROM public.game_patches
   WHERE status = 'published' AND ord < v_p.ord ORDER BY ord DESC LIMIT 1;

  RETURN jsonb_build_object(
    'patch', jsonb_build_object('version', v_p.version, 'season', v_p.season, 'status', v_p.status,
                                'title', v_p.title, 'notes', v_p.notes, 'released_on', v_p.released_on),
    'previous', v_prev.version,
    'tiers', coalesce((
      SELECT jsonb_agg(x ORDER BY x ->> 'name')
      FROM (
        SELECT jsonb_build_object('slug', c.slug, 'name', c.name, 'from', t0.slug, 'to', t1.slug,
                                  'direction', CASE WHEN t0.sort IS NULL THEN 'new'
                                                    WHEN t1.sort < t0.sort THEN 'up' ELSE 'down' END) AS x
        FROM public.characters c
        LEFT JOIN LATERAL (
          SELECT ti.slug, ti.sort FROM public.character_tiers ct JOIN public.tiers ti ON ti.id = ct.tier_id
          WHERE ct.character_id = c.id AND v_prev.id IS NOT NULL
            AND public.visible_at(ct.valid_from_patch, ct.valid_to_patch, v_prev.id) LIMIT 1) t0 ON true
        LEFT JOIN LATERAL (
          SELECT ti.slug, ti.sort FROM public.character_tiers ct JOIN public.tiers ti ON ti.id = ct.tier_id
          WHERE ct.character_id = c.id
            AND public.visible_at(ct.valid_from_patch, ct.valid_to_patch, v_p.id) LIMIT 1) t1 ON true
        WHERE t1.slug IS DISTINCT FROM t0.slug AND t1.slug IS NOT NULL
      ) s), '[]'::jsonb),
    'builds', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'character', c.slug, 'character_name', c.name, 'slug', b.slug, 'name', b.name,
               'is_new', NOT EXISTS (
                 SELECT 1 FROM public.builds b0
                 WHERE b0.character_id = b.character_id AND b0.slug = b.slug AND v_prev.id IS NOT NULL
                   AND public.visible_at(b0.valid_from_patch, b0.valid_to_patch, v_prev.id)))
             ORDER BY c.sort, b.ord)
      FROM public.builds b JOIN public.characters c ON c.id = b.character_id
      WHERE b.valid_from_patch = v_p.id), '[]'::jsonb),
    'teams', coalesce((
      SELECT jsonb_agg(jsonb_build_object(
               'slug', t.slug, 'name', t.name, 'element', public._element_json(t.element_id),
               'is_new', NOT EXISTS (
                 SELECT 1 FROM public.teams t0
                 WHERE t0.slug = t.slug AND v_prev.id IS NOT NULL
                   AND public.visible_at(t0.valid_from_patch, t0.valid_to_patch, v_prev.id)))
             ORDER BY t.ord)
      FROM public.teams t WHERE t.valid_from_patch = v_p.id), '[]'::jsonb)
  );
END;
$$;

-- ===========================================================================
-- Patch (admin)
-- ===========================================================================
CREATE FUNCTION public.create_patch(p_version text, p_ord int, p_season text DEFAULT NULL,
                                    p_title jsonb DEFAULT NULL, p_notes jsonb DEFAULT NULL)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id bigint;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Chỉ admin được tạo patch' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_ord <= coalesce((SELECT max(ord) FROM public.game_patches WHERE status = 'published'), 0) THEN
    RAISE EXCEPTION 'ord % phải lớn hơn patch đã publish mới nhất', p_ord;
  END IF;
  INSERT INTO public.game_patches (version, ord, season, title, notes, status)
  VALUES (p_version, p_ord, p_season, p_title, p_notes, 'draft')
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE FUNCTION public.publish_patch(p_patch_id bigint)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Chỉ admin được publish patch' USING ERRCODE = 'insufficient_privilege';
  END IF;
  UPDATE public.game_patches
     SET status = 'published',
         published_at = now(),
         released_on = coalesce(released_on, current_date)
   WHERE id = p_patch_id AND status = 'draft';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Patch % không phải draft', p_patch_id;
  END IF;
END;
$$;

-- Đóng bản ghi cũ ở patch draft và tạo bản sao (kèm bảng con) bắt đầu từ patch draft.
CREATE FUNCTION public.fork_for_patch(p_table text, p_row_id bigint, p_patch_id bigint)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, audit
AS $$
DECLARE
  v_from bigint;
  v_to   bigint;
  v_cols text;
  v_new  bigint;
BEGIN
  IF NOT public.is_editor() THEN
    RAISE EXCEPTION 'Cần quyền editor' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF p_table NOT IN ('character_tiers', 'kit_entries', 'builds', 'teams') THEN
    RAISE EXCEPTION 'Bảng % không gắn patch', p_table;
  END IF;
  IF NOT public.patch_is_draft(p_patch_id) THEN
    RAISE EXCEPTION 'Patch % không phải draft', p_patch_id;
  END IF;

  EXECUTE format('SELECT valid_from_patch, valid_to_patch FROM public.%I WHERE id = $1 FOR UPDATE', p_table)
    INTO v_from, v_to USING p_row_id;
  IF v_from IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy %.%', p_table, p_row_id;
  END IF;
  IF v_from = p_patch_id THEN
    RETURN p_row_id;   -- đã thuộc patch draft, sửa thẳng
  END IF;
  IF NOT public.visible_at(v_from, v_to, p_patch_id) THEN
    RAISE EXCEPTION 'Bản ghi %.% không có hiệu lực ở patch %', p_table, p_row_id, p_patch_id;
  END IF;

  IF audit.current_reason() IS NULL THEN
    PERFORM set_config('audit.reason',
      'fork → patch ' || (SELECT version FROM public.game_patches WHERE id = p_patch_id), true);
  END IF;

  SELECT string_agg(quote_ident(column_name), ', ' ORDER BY ordinal_position) INTO v_cols
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = p_table
    AND column_name NOT IN ('id', 'created_at', 'updated_at', 'created_by', 'updated_by',
                            'valid_from_patch', 'valid_to_patch');

  EXECUTE format('UPDATE public.%I SET valid_to_patch = $2 WHERE id = $1', p_table)
    USING p_row_id, p_patch_id;

  EXECUTE format(
    'INSERT INTO public.%1$I (%2$s, valid_from_patch, valid_to_patch, created_by)
     SELECT %2$s, $2, $3, auth.uid() FROM public.%1$I WHERE id = $1
     RETURNING id', p_table, v_cols)
    INTO v_new USING p_row_id, p_patch_id, v_to;

  IF p_table = 'builds' THEN
    INSERT INTO public.build_skills (build_id, skill_id, level, ord)
      SELECT v_new, skill_id, level, ord FROM public.build_skills WHERE build_id = p_row_id;
    INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
      SELECT v_new, slot_id, armor_piece_id FROM public.build_armor WHERE build_id = p_row_id;
    INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
      SELECT v_new, slot_id, visage_id, is_inferred FROM public.build_visages WHERE build_id = p_row_id;
  ELSIF p_table = 'teams' THEN
    INSERT INTO public.team_members (team_id, slot, character_id, is_main, note)
      SELECT v_new, slot, character_id, is_main, note FROM public.team_members WHERE team_id = p_row_id;
  END IF;

  RETURN v_new;
END;
$$;

-- ===========================================================================
-- Lưu build / team trong 1 transaction (→ 1 tx_id trong audit)
-- Xung đột: gửi expected_updated_at; nếu khác → lỗi PT409 kèm DETAIL json.
-- ===========================================================================
CREATE FUNCTION public._check_conflict(p_table text, p_id bigint, p_expected timestamptz)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_at timestamptz;
  v_by uuid;
BEGIN
  EXECUTE format('SELECT updated_at, updated_by FROM public.%I WHERE id = $1 FOR UPDATE', p_table)
    INTO v_at, v_by USING p_id;
  IF v_at IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy %.% hoặc không có quyền', p_table, p_id
      USING ERRCODE = 'no_data_found';
  END IF;
  IF p_expected IS NOT NULL AND v_at <> p_expected THEN
    RAISE EXCEPTION 'Đã có người sửa lúc %', to_char(v_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM')
      USING ERRCODE = 'PT409',
            DETAIL = jsonb_build_object('updated_at', v_at, 'updated_by', public.profile_display_name(v_by))::text;
  END IF;
END;
$$;

CREATE FUNCTION public.save_build(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_id bigint := (payload ->> 'id')::bigint;
BEGIN
  IF NOT public.is_editor() THEN
    RAISE EXCEPTION 'Cần quyền editor' USING ERRCODE = 'insufficient_privilege';
  END IF;
  -- Lý do thay đổi gửi kèm payload (dự phòng khi header x-change-reason bị CORS chặn).
  IF coalesce(payload ->> 'reason', '') <> '' THEN
    PERFORM set_config('audit.reason', payload ->> 'reason', true);
  END IF;

  IF v_id IS NULL THEN
    INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
                               weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
    VALUES (
      (payload ->> 'character_id')::bigint,
      coalesce(payload ->> 'slug', public.slugify(payload -> 'name' ->> 'vi')),
      coalesce((payload ->> 'ord')::int, 0),
      payload -> 'name',
      nullif(payload -> 'when_to_use', 'null'::jsonb),
      nullif(payload -> 'rationale', 'null'::jsonb),
      coalesce(payload ->> 'target', 'normal'),
      (payload ->> 'element_id')::bigint,
      (payload ->> 'weapon_id')::bigint,
      nullif(payload -> 'weapon_label', 'null'::jsonb),
      coalesce((payload ->> 'is_inferred')::boolean, false),
      (payload ->> 'source_id')::bigint,
      coalesce((payload ->> 'valid_from_patch')::bigint, public.resolve_patch(NULL)),
      coalesce(nullif(payload -> 'attributes', 'null'::jsonb), '{}'::jsonb))
    RETURNING id INTO v_id;
  ELSE
    PERFORM public._check_conflict('builds', v_id, (payload ->> 'expected_updated_at')::timestamptz);
    -- Chỉ cập nhật các khóa có trong payload; gửi null để xoá giá trị.
    UPDATE public.builds SET
      slug         = coalesce(payload ->> 'slug', slug),
      ord          = coalesce((payload ->> 'ord')::int, ord),
      name         = coalesce(nullif(payload -> 'name', 'null'::jsonb), name),
      when_to_use  = CASE WHEN payload ? 'when_to_use' THEN nullif(payload -> 'when_to_use', 'null'::jsonb) ELSE when_to_use END,
      rationale    = CASE WHEN payload ? 'rationale' THEN nullif(payload -> 'rationale', 'null'::jsonb) ELSE rationale END,
      target       = coalesce(payload ->> 'target', target),
      element_id   = CASE WHEN payload ? 'element_id' THEN (payload ->> 'element_id')::bigint ELSE element_id END,
      weapon_id    = CASE WHEN payload ? 'weapon_id' THEN (payload ->> 'weapon_id')::bigint ELSE weapon_id END,
      weapon_label = CASE WHEN payload ? 'weapon_label' THEN nullif(payload -> 'weapon_label', 'null'::jsonb) ELSE weapon_label END,
      is_inferred  = coalesce((payload ->> 'is_inferred')::boolean, is_inferred),
      source_id    = CASE WHEN payload ? 'source_id' THEN (payload ->> 'source_id')::bigint ELSE source_id END,
      attributes   = coalesce(nullif(payload -> 'attributes', 'null'::jsonb), attributes)
    WHERE id = v_id;
  END IF;

  IF payload ? 'skills' THEN
    DELETE FROM public.build_skills
     WHERE build_id = v_id
       AND skill_id NOT IN (SELECT (x ->> 'skill_id')::bigint FROM jsonb_array_elements(payload -> 'skills') x
                            WHERE x ->> 'skill_id' IS NOT NULL);
    INSERT INTO public.build_skills (build_id, skill_id, level, ord)
    SELECT v_id, (x ->> 'skill_id')::bigint, (x ->> 'level')::int, coalesce((x ->> 'ord')::int, (n - 1)::int)
    FROM jsonb_array_elements(payload -> 'skills') WITH ORDINALITY AS s(x, n)
    ON CONFLICT (build_id, skill_id) DO UPDATE SET level = EXCLUDED.level, ord = EXCLUDED.ord;
  END IF;

  IF payload ? 'armor' THEN
    DELETE FROM public.build_armor
     WHERE build_id = v_id
       AND slot_id NOT IN (SELECT (x ->> 'slot_id')::bigint FROM jsonb_array_elements(payload -> 'armor') x
                           WHERE x ->> 'slot_id' IS NOT NULL);
    INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
    SELECT v_id, (x ->> 'slot_id')::bigint, (x ->> 'armor_piece_id')::bigint
    FROM jsonb_array_elements(payload -> 'armor') x
    ON CONFLICT (build_id, slot_id) DO UPDATE SET armor_piece_id = EXCLUDED.armor_piece_id;
  END IF;

  IF payload ? 'visages' THEN
    DELETE FROM public.build_visages
     WHERE build_id = v_id
       AND slot_id NOT IN (SELECT (x ->> 'slot_id')::bigint FROM jsonb_array_elements(payload -> 'visages') x
                           WHERE x ->> 'slot_id' IS NOT NULL);
    INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
    SELECT v_id, (x ->> 'slot_id')::bigint, (x ->> 'visage_id')::bigint, coalesce((x ->> 'is_inferred')::boolean, false)
    FROM jsonb_array_elements(payload -> 'visages') x
    ON CONFLICT (build_id, slot_id) DO UPDATE
      SET visage_id = EXCLUDED.visage_id, is_inferred = EXCLUDED.is_inferred;
  END IF;

  RETURN (SELECT jsonb_build_object('id', id, 'updated_at', updated_at) FROM public.builds WHERE id = v_id);
END;
$$;

CREATE FUNCTION public.save_team(payload jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_id bigint := (payload ->> 'id')::bigint;
BEGIN
  IF NOT public.is_editor() THEN
    RAISE EXCEPTION 'Cần quyền editor' USING ERRCODE = 'insufficient_privilege';
  END IF;
  -- Lý do thay đổi gửi kèm payload (dự phòng khi header x-change-reason bị CORS chặn).
  IF coalesce(payload ->> 'reason', '') <> '' THEN
    PERFORM set_config('audit.reason', payload ->> 'reason', true);
  END IF;

  IF v_id IS NULL THEN
    INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
    VALUES (
      coalesce(payload ->> 'slug', public.slugify(payload -> 'name' ->> 'vi')),
      payload -> 'name',
      (payload ->> 'element_id')::bigint,
      coalesce((payload ->> 'is_f2p')::boolean, false),
      nullif(payload -> 'note', 'null'::jsonb),
      nullif(payload -> 'swaps', 'null'::jsonb),
      coalesce((payload ->> 'ord')::int, 0),
      coalesce((payload ->> 'valid_from_patch')::bigint, public.resolve_patch(NULL)),
      coalesce(nullif(payload -> 'attributes', 'null'::jsonb), '{}'::jsonb))
    RETURNING id INTO v_id;
  ELSE
    PERFORM public._check_conflict('teams', v_id, (payload ->> 'expected_updated_at')::timestamptz);
    UPDATE public.teams SET
      slug       = coalesce(payload ->> 'slug', slug),
      name       = coalesce(nullif(payload -> 'name', 'null'::jsonb), name),
      element_id = coalesce((payload ->> 'element_id')::bigint, element_id),
      is_f2p     = coalesce((payload ->> 'is_f2p')::boolean, is_f2p),
      note       = CASE WHEN payload ? 'note' THEN nullif(payload -> 'note', 'null'::jsonb) ELSE note END,
      swaps      = CASE WHEN payload ? 'swaps' THEN nullif(payload -> 'swaps', 'null'::jsonb) ELSE swaps END,
      ord        = coalesce((payload ->> 'ord')::int, ord),
      attributes = coalesce(nullif(payload -> 'attributes', 'null'::jsonb), attributes)
    WHERE id = v_id;
  END IF;

  IF payload ? 'members' THEN
    DELETE FROM public.team_members
     WHERE team_id = v_id
       AND slot NOT IN (SELECT (x ->> 'slot')::int FROM jsonb_array_elements(payload -> 'members') x
                        WHERE x ->> 'slot' IS NOT NULL);
    INSERT INTO public.team_members (team_id, slot, character_id, is_main, note)
    SELECT v_id, (x ->> 'slot')::int, (x ->> 'character_id')::bigint,
           coalesce((x ->> 'is_main')::boolean, false), nullif(x -> 'note', 'null'::jsonb)
    FROM jsonb_array_elements(payload -> 'members') x
    ON CONFLICT (team_id, slot) DO UPDATE
      SET character_id = EXCLUDED.character_id, is_main = EXCLUDED.is_main, note = EXCLUDED.note;
  END IF;

  RETURN (SELECT jsonb_build_object('id', id, 'updated_at', updated_at) FROM public.teams WHERE id = v_id);
END;
$$;

-- ===========================================================================
-- Hoàn tác (admin) – SPECS 5.6
-- ===========================================================================
-- Hàm nội bộ đặt trong schema audit (không expose qua PostgREST).
CREATE FUNCTION audit.revert_one(p_log audit.log)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, audit
AS $$
DECLARE
  v_newer bigint[];
  v_where text;
  v_cols  text;
  v_rows  int;
BEGIN
  -- Bỏ qua thay đổi cùng lần lưu (đang được hoàn tác cùng lúc) và thay đổi do chính lần hoàn tác này.
  SELECT array_agg(l.id ORDER BY l.id) INTO v_newer
  FROM audit.log l
  WHERE l.table_name = p_log.table_name AND l.row_key = p_log.row_key AND l.id > p_log.id
    AND l.tx_id <> p_log.tx_id AND l.tx_id <> txid_current();
  IF v_newer IS NOT NULL THEN
    RAISE EXCEPTION 'Dòng đã bị sửa tiếp sau #%: hãy hoàn tác các thay đổi mới hơn trước (%)', p_log.id, v_newer
      USING ERRCODE = 'PT409', DETAIL = to_jsonb(v_newer)::text;
  END IF;

  SELECT string_agg(format('(to_jsonb(t) -> %L) = %L::jsonb', k, p_log.row_key -> k), ' AND ')
    INTO v_where
  FROM jsonb_object_keys(p_log.row_key) AS k;

  IF p_log.action = 'INSERT' THEN
    EXECUTE format('DELETE FROM public.%I t WHERE %s', p_log.table_name, v_where);
  ELSIF p_log.action = 'DELETE' THEN
    EXECUTE format(
      'INSERT INTO public.%1$I OVERRIDING SYSTEM VALUE
         SELECT * FROM jsonb_populate_record(NULL::public.%1$I, $1)', p_log.table_name)
      USING p_log.old_data;
  ELSE
    SELECT string_agg(quote_ident(f), ', ') INTO v_cols FROM unnest(p_log.changed_fields) AS f;
    EXECUTE format(
      'UPDATE public.%1$I t SET (%2$s) = (SELECT %2$s FROM jsonb_populate_record(NULL::public.%1$I, $1)) WHERE %3$s',
      p_log.table_name, v_cols, v_where)
      USING p_log.old_data;
  END IF;

  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows = 0 THEN
    RAISE EXCEPTION 'Không hoàn tác được #%: dòng không còn tồn tại', p_log.id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION audit.revert_one(audit.log) FROM PUBLIC, anon, authenticated;

CREATE FUNCTION public.revert_change(p_log_id bigint)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, audit
AS $$
DECLARE
  v_log audit.log;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Chỉ admin được hoàn tác' USING ERRCODE = 'insufficient_privilege';
  END IF;
  SELECT * INTO v_log FROM audit.log WHERE id = p_log_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không có mục lịch sử #%', p_log_id;
  END IF;
  PERFORM set_config('audit.reason', 'revert #' || p_log_id, true);
  PERFORM audit.revert_one(v_log);
  RETURN jsonb_build_object('reverted', jsonb_build_array(p_log_id));
END;
$$;

CREATE FUNCTION public.revert_transaction(p_tx_id bigint)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, audit
AS $$
DECLARE
  v_log  audit.log;
  v_done bigint[] := '{}';
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Chỉ admin được hoàn tác' USING ERRCODE = 'insufficient_privilege';
  END IF;
  PERFORM set_config('audit.reason', 'revert tx #' || p_tx_id, true);
  FOR v_log IN SELECT * FROM audit.log WHERE tx_id = p_tx_id ORDER BY id DESC LOOP
    PERFORM audit.revert_one(v_log);
    v_done := v_done || v_log.id;
  END LOOP;
  IF cardinality(v_done) = 0 THEN
    RAISE EXCEPTION 'Không có thay đổi nào trong lần lưu %', p_tx_id;
  END IF;
  RETURN jsonb_build_object('reverted', to_jsonb(v_done));
END;
$$;

-- ===========================================================================
-- Quyền thực thi
-- ===========================================================================
-- Hàm nội bộ / quản trị: không cho anon gọi qua /rpc.
REVOKE EXECUTE ON FUNCTION public._attach_updated_at(regclass) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public._check_conflict(text, bigint, timestamptz) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.profile_display_name(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.create_patch(text, int, text, jsonb, jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.publish_patch(bigint) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.fork_for_patch(text, bigint, bigint) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.save_build(jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.save_team(jsonb) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.revert_change(bigint) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.revert_transaction(bigint) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public._check_conflict(text, bigint, timestamptz) TO authenticated;
