-- 0008 – Nút "Cập nhật dữ liệu": lần chạy đồng bộ + đề xuất thay đổi chờ duyệt
-- AI (Edge Function sync-sources) chỉ TẠO đề xuất; editor duyệt thì mới ghi vào patch nháp.

-- ---------------------------------------------------------------------------
-- Cấu hình nguồn đồng bộ (sources.attributes):
--   sync  : true = Edge Function sẽ đọc trang này
--   kind  : 'tier' | 'builds'
--   trust : 'primary' (đủ để xác nhận) | 'secondary' (cần thêm nguồn khác)
--   weapon: loại vũ khí của trang build (gợi ý cho AI)
-- ---------------------------------------------------------------------------
INSERT INTO public.sources (slug, title, url, as_of, attributes) VALUES
  ('gamewith-tier-list', 'GameWith – Adventurer Tier List', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/adventurer-tier-list', '2026-12-01', '{"sync": true, "kind": "tier", "trust": "primary"}'),
  ('axeetech-tier-list', 'AxeeTech – Tier List', 'https://axeetech.com/?p=118484', '2026-11-08', '{"sync": true, "kind": "tier", "trust": "secondary"}'),
  ('gamewith-builds-gs', 'GameWith – Best Great Sword builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-great-sword-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "gs"}'),
  ('gamewith-builds-ls', 'GameWith – Best Long Sword builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-long-sword-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "ls"}'),
  ('gamewith-builds-db', 'GameWith – Best Dual Blades builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-dual-blades-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "db"}'),
  ('gamewith-builds-lance', 'GameWith – Best Lance builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-lance-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "lance"}'),
  ('gamewith-builds-bow', 'GameWith – Best Bow builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-bow-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "bow"}'),
  ('gamewith-builds-hbg', 'GameWith – Best Heavy Bowgun builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-heavy-bowgun-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "hbg"}'),
  ('gamewith-builds-hammer', 'GameWith – Best Hammer builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-hammer-builds', '2026-12-01', '{"sync": true, "kind": "builds", "trust": "primary", "weapon": "hammer"}')
ON CONFLICT (slug) DO UPDATE SET attributes = public.sources.attributes || EXCLUDED.attributes;

-- ---------------------------------------------------------------------------
-- sync_runs: mỗi lần bấm "Cập nhật"
-- ---------------------------------------------------------------------------
CREATE TABLE public.sync_runs (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  status       text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'done', 'failed')),
  started_at   timestamptz NOT NULL DEFAULT now(),
  finished_at  timestamptz,
  triggered_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  summary      jsonb NOT NULL DEFAULT '{}',
  error        text,
  attributes   jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- change_proposals: từng thay đổi AI đề xuất
-- ---------------------------------------------------------------------------
CREATE TABLE public.change_proposals (
  id                bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  run_id            bigint REFERENCES public.sync_runs (id) ON DELETE SET NULL,
  kind              text NOT NULL CHECK (kind IN ('tier', 'build_new', 'build_update', 'note')),
  character_id      bigint REFERENCES public.characters (id) ON DELETE CASCADE,
  target_id         bigint,                       -- character_tiers.id / builds.id hiện có (nếu là cập nhật)
  title             text NOT NULL,
  before            jsonb,
  after             jsonb NOT NULL,
  sources           jsonb NOT NULL DEFAULT '[]',  -- [{slug, title, url}]
  confidence        text NOT NULL DEFAULT 'confirmed' CHECK (confidence IN ('confirmed', 'inferred')),
  status            text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'superseded')),
  fingerprint       text NOT NULL,                -- chống đề xuất lặp lại (kể cả đã bỏ)
  decided_by        uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  decided_at        timestamptz,
  decision_note     text,
  applied_patch_id  bigint REFERENCES public.game_patches (id),
  applied_target_id bigint,
  attributes        jsonb NOT NULL DEFAULT '{}',
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  created_by        uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by        uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX change_proposals_fingerprint_idx ON public.change_proposals (fingerprint);
CREATE INDEX change_proposals_status_idx ON public.change_proposals (status, created_at DESC);
CREATE INDEX change_proposals_char_idx ON public.change_proposals (character_id);

SELECT public._attach_updated_at('public.sync_runs');
SELECT public._attach_updated_at('public.change_proposals');
SELECT audit.attach('public.sync_runs');
SELECT audit.attach('public.change_proposals');

-- RLS: chỉ editor/admin thấy và xử lý; Edge Function ghi bằng service_role (bỏ qua RLS).
ALTER TABLE public.sync_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.change_proposals ENABLE ROW LEVEL SECURITY;

CREATE POLICY editor_read ON public.sync_runs FOR SELECT TO authenticated USING (public.is_editor());
CREATE POLICY admin_delete ON public.sync_runs FOR DELETE TO authenticated USING (public.is_admin());

CREATE POLICY editor_read ON public.change_proposals FOR SELECT TO authenticated USING (public.is_editor());
CREATE POLICY editor_update ON public.change_proposals FOR UPDATE TO authenticated
  USING (public.is_editor()) WITH CHECK (public.is_editor());
CREATE POLICY admin_delete ON public.change_proposals FOR DELETE TO authenticated USING (public.is_admin());

REVOKE ALL ON public.sync_runs, public.change_proposals FROM anon;

-- ===========================================================================
-- Tra / tạo mục thư viện theo tên (dùng khi duyệt đề xuất)
-- ===========================================================================
CREATE FUNCTION public._ensure_skill(p_name text, p_is_set boolean DEFAULT false)
RETURNS bigint
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_id bigint;
BEGIN
  SELECT id INTO v_id FROM public.armor_skills WHERE slug = public.slugify(p_name);
  IF v_id IS NULL THEN
    INSERT INTO public.armor_skills (slug, name, is_set_skill, max_level)
    VALUES (public.slugify(p_name), p_name, p_is_set, CASE WHEN p_is_set THEN 1 ELSE 7 END)
    RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END;
$$;

CREATE FUNCTION public._ensure_armor(p_name text, p_slot text)
RETURNS bigint
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_id   bigint;
  v_rank text := substring(p_name FROM '\s(I|II|III|IV|V|VI|VII|VIII|IX|X)$');
BEGIN
  IF p_name IS NULL OR btrim(p_name) = '' THEN
    RETURN NULL;
  END IF;
  SELECT id INTO v_id FROM public.armor_pieces WHERE slug = public.slugify(p_name);
  IF v_id IS NULL THEN
    INSERT INTO public.armor_pieces (slug, name, slot_id, rank, set_name)
    VALUES (
      public.slugify(p_name), btrim(p_name),
      (SELECT id FROM public.armor_slots WHERE slug = p_slot),
      v_rank,
      nullif(regexp_replace(regexp_replace(btrim(p_name), '\s(I|II|III|IV|V|VI|VII|VIII|IX|X)$', ''), '\s+\S+$', ''), ''))
    RETURNING id INTO v_id;
  END IF;
  RETURN v_id;
END;
$$;

CREATE FUNCTION public._ensure_weapon(p_weapon jsonb, p_default_type text)
RETURNS bigint
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_id   bigint;
  v_name text := btrim(p_weapon ->> 'name');
BEGIN
  IF v_name IS NULL OR v_name = '' THEN
    RETURN NULL;
  END IF;
  SELECT id INTO v_id FROM public.weapons WHERE slug = public.slugify(v_name);
  IF v_id IS NULL THEN
    INSERT INTO public.weapons (slug, name, weapon_type_id, element_id, element_value, affinity, rank)
    VALUES (
      public.slugify(v_name), v_name,
      (SELECT id FROM public.weapon_types WHERE slug = coalesce(p_weapon ->> 'type', p_default_type)),
      (SELECT id FROM public.elements WHERE slug = p_weapon ->> 'element'),
      (p_weapon ->> 'element_value')::int,
      (p_weapon ->> 'affinity')::numeric,
      substring(v_name FROM '\s(I|II|III|IV|V|VI|VII|VIII|IX|X)$'))
    RETURNING id INTO v_id;
  ELSE
    -- Bổ sung chỉ số còn thiếu, không ghi đè số đã có
    UPDATE public.weapons SET
      element_id    = coalesce(element_id, (SELECT id FROM public.elements WHERE slug = p_weapon ->> 'element')),
      element_value = coalesce(element_value, (p_weapon ->> 'element_value')::int),
      affinity      = coalesce(affinity, (p_weapon ->> 'affinity')::numeric)
    WHERE id = v_id;
  END IF;
  RETURN v_id;
END;
$$;

-- ===========================================================================
-- Duyệt / bỏ đề xuất
-- ===========================================================================
CREATE FUNCTION public.apply_proposal(p_id bigint, p_patch_id bigint)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_p       public.change_proposals;
  v_a       jsonb;
  v_ct_id   bigint;
  v_bid     bigint;
  v_slug    text;
  v_n       int := 1;
  v_wtype   text;
  v_payload jsonb;
  v_skills  jsonb;
  v_armor   jsonb;
  v_result  bigint;
  v_source  bigint;
BEGIN
  IF NOT public.is_editor() THEN
    RAISE EXCEPTION 'Cần quyền editor' USING ERRCODE = 'insufficient_privilege';
  END IF;
  IF NOT public.patch_is_draft(p_patch_id) THEN
    RAISE EXCEPTION 'Hãy chọn một patch nháp để ghi thay đổi' USING ERRCODE = 'check_violation';
  END IF;

  SELECT * INTO v_p FROM public.change_proposals WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không có đề xuất #%', p_id;
  END IF;
  IF v_p.status <> 'pending' THEN
    RAISE EXCEPTION 'Đề xuất #% đã được xử lý (%)', p_id, v_p.status;
  END IF;

  v_a := v_p.after;
  v_source := (SELECT id FROM public.sources WHERE slug = v_p.sources -> 0 ->> 'slug');
  IF audit.current_reason() IS NULL THEN
    PERFORM set_config('audit.reason', left('Đề xuất #' || p_id || ': ' || v_p.title, 300), true);
  END IF;

  -- ---------------------------------------------------------------- tier
  IF v_p.kind = 'tier' THEN
    SELECT ct.id INTO v_ct_id
    FROM public.character_tiers ct
    WHERE ct.character_id = v_p.character_id
      AND public.visible_at(ct.valid_from_patch, ct.valid_to_patch, p_patch_id)
    LIMIT 1;

    IF v_ct_id IS NOT NULL THEN
      v_result := public.fork_for_patch('character_tiers', v_ct_id, p_patch_id);
      UPDATE public.character_tiers
         SET tier_id = (SELECT id FROM public.tiers WHERE slug = v_a ->> 'tier'),
             source_id = coalesce(v_source, source_id)
       WHERE id = v_result;
    ELSE
      INSERT INTO public.character_tiers (character_id, tier_id, source_id, valid_from_patch)
      VALUES (v_p.character_id, (SELECT id FROM public.tiers WHERE slug = v_a ->> 'tier'), v_source, p_patch_id)
      RETURNING id INTO v_result;
    END IF;

  -- ---------------------------------------------------------------- build
  ELSIF v_p.kind IN ('build_new', 'build_update') THEN
    SELECT wt.slug INTO v_wtype
    FROM public.characters c LEFT JOIN public.weapon_types wt ON wt.id = c.weapon_type_id
    WHERE c.id = v_p.character_id;

    SELECT coalesce(jsonb_agg(jsonb_build_object(
             'skill_id', public._ensure_skill(s ->> 'name', coalesce((s ->> 'set')::boolean, false)),
             'level', CASE WHEN coalesce((s ->> 'set')::boolean, false) THEN NULL ELSE (s ->> 'level')::int END,
             'ord', n - 1) ORDER BY n), '[]'::jsonb)
      INTO v_skills
    FROM jsonb_array_elements(coalesce(v_a -> 'skills', '[]')) WITH ORDINALITY AS t(s, n);

    SELECT coalesce(jsonb_agg(jsonb_build_object(
             'slot_id', sl.id,
             'armor_piece_id', public._ensure_armor(v_a -> 'armor' ->> sl.slug, sl.slug)) ORDER BY sl.sort), '[]'::jsonb)
      INTO v_armor
    FROM public.armor_slots sl
    WHERE v_a -> 'armor' ? sl.slug;

    v_payload := jsonb_build_object(
      'when_to_use', CASE WHEN v_a ->> 'when_to_use' IS NULL THEN NULL ELSE jsonb_build_object('vi', v_a ->> 'when_to_use') END,
      'rationale',   CASE WHEN v_a ->> 'rationale' IS NULL THEN NULL ELSE jsonb_build_object('vi', v_a ->> 'rationale') END,
      'target', coalesce(v_a ->> 'target', 'normal'),
      'element_id', (SELECT id FROM public.elements WHERE slug = v_a ->> 'element'),
      'weapon_id', CASE WHEN jsonb_typeof(v_a -> 'weapon') = 'object'
                        THEN public._ensure_weapon(v_a -> 'weapon', v_wtype) END,
      'is_inferred', v_p.confidence = 'inferred',
      'source_id', v_source,
      'skills', v_skills,
      'armor', v_armor);

    IF v_payload ->> 'weapon_id' IS NULL THEN
      v_payload := v_payload || jsonb_build_object('weapon_label',
        jsonb_build_object('vi', coalesce(v_a -> 'weapon' ->> 'name', v_a ->> 'weapon_label', '?')));
    ELSE
      v_payload := v_payload || jsonb_build_object('weapon_label', NULL);
    END IF;

    IF v_p.kind = 'build_update' AND v_p.target_id IS NOT NULL THEN
      v_bid := public.fork_for_patch('builds', v_p.target_id, p_patch_id);
      v_payload := v_payload || jsonb_build_object('id', v_bid);
    ELSE
      v_slug := public.slugify(v_a ->> 'name');
      WHILE EXISTS (SELECT 1 FROM public.builds WHERE character_id = v_p.character_id
                      AND slug = CASE WHEN v_n = 1 THEN v_slug ELSE v_slug || '-' || v_n END) LOOP
        v_n := v_n + 1;
      END LOOP;
      v_payload := v_payload || jsonb_build_object(
        'character_id', v_p.character_id,
        'slug', CASE WHEN v_n = 1 THEN v_slug ELSE v_slug || '-' || v_n END,
        'name', jsonb_build_object('vi', v_a ->> 'name'),
        'valid_from_patch', p_patch_id,
        'ord', coalesce((SELECT max(ord) + 1 FROM public.builds WHERE character_id = v_p.character_id), 0),
        'visages', coalesce((
          SELECT jsonb_build_array(jsonb_build_object('slot_id', vs.id, 'visage_id', v.id, 'is_inferred', true))
          FROM public.visage_slots vs, public.visages v
          WHERE vs.slug = 'set4'
            AND v.slug = CASE coalesce(v_a ->> 'element', '')
                           WHEN 'fire' THEN 'ink-of-flames' WHEN 'water' THEN 'ink-of-water'
                           WHEN 'thunder' THEN 'ink-of-thunder' WHEN 'ice' THEN 'ink-of-frost'
                           WHEN 'dragon' THEN 'ink-of-dragon' ELSE 'ink-of-might' END), '[]'::jsonb));
    END IF;

    v_result := (public.save_build(v_payload) ->> 'id')::bigint;
  ELSE
    RAISE EXCEPTION 'Loại đề xuất % không tự áp dụng được – xử lý tay rồi bấm Bỏ', v_p.kind;
  END IF;

  UPDATE public.change_proposals
     SET status = 'approved', decided_by = auth.uid(), decided_at = now(),
         applied_patch_id = p_patch_id, applied_target_id = v_result
   WHERE id = p_id;

  RETURN jsonb_build_object('id', p_id, 'applied_target_id', v_result);
END;
$$;

CREATE FUNCTION public.reject_proposal(p_id bigint, p_note text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_editor() THEN
    RAISE EXCEPTION 'Cần quyền editor' USING ERRCODE = 'insufficient_privilege';
  END IF;
  UPDATE public.change_proposals
     SET status = 'rejected', decided_by = auth.uid(), decided_at = now(), decision_note = p_note
   WHERE id = p_id AND status = 'pending';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Đề xuất #% không còn chờ duyệt', p_id;
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public._ensure_skill(text, boolean) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public._ensure_armor(text, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public._ensure_weapon(jsonb, text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.apply_proposal(bigint, bigint) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.reject_proposal(bigint, text) FROM PUBLIC, anon;
