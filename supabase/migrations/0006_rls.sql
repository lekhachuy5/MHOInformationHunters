-- 0006 – phân quyền (RLS)
-- SPECS 5.7. RLS bật trên MỌI bảng; không policy ghi nào dùng USING (true).
-- Lưu ý: `current_role` là từ khoá SQL nên hàm đặt tên app_current_role().

CREATE FUNCTION public.app_current_role()
RETURNS public.app_role
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    (SELECT CASE WHEN is_disabled THEN 'viewer'::public.app_role ELSE role END
       FROM public.profiles WHERE id = auth.uid()),
    'viewer'::public.app_role);
$$;

CREATE FUNCTION public.is_editor()
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public
AS $$ SELECT public.app_current_role() IN ('editor', 'admin') $$;

CREATE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public
AS $$ SELECT public.app_current_role() = 'admin' $$;

-- Bản ghi gắn patch mà editor được ghi: thuộc patch draft (admin ghi mọi bản ghi).
CREATE FUNCTION public.can_write_patched(p_from bigint)
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public
AS $$ SELECT public.is_admin() OR (public.is_editor() AND public.patch_is_draft(p_from)) $$;

-- Bản ghi gắn patch mà người xem được đọc: không thuộc patch draft.
CREATE FUNCTION public.can_read_patched(p_from bigint)
RETURNS boolean
LANGUAGE sql STABLE
SET search_path = public
AS $$ SELECT public.is_editor() OR NOT public.patch_is_draft(p_from) $$;

-- ---------------------------------------------------------------------------
-- Bật RLS cho mọi bảng
-- ---------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOR t IN
    SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relkind = 'r'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;
ALTER TABLE audit.log ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Danh mục + thư viện: ai cũng đọc; editor thêm/sửa; admin xoá
-- ---------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'elements', 'weapon_types', 'adv_classes', 'armor_slots', 'visage_slots', 'rarities', 'tiers',
    'armor_skills', 'weapons', 'armor_pieces', 'armor_piece_skills', 'visages', 'buddies', 'sources'
  ] LOOP
    EXECUTE format('CREATE POLICY read_all ON public.%I FOR SELECT TO anon, authenticated USING (true)', t);
    EXECUTE format('CREATE POLICY editor_insert ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_editor())', t);
    EXECUTE format('CREATE POLICY editor_update ON public.%I FOR UPDATE TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor())', t);
    EXECUTE format('CREATE POLICY admin_delete ON public.%I FOR DELETE TO authenticated USING (public.is_admin())', t);
  END LOOP;
END $$;

-- ---------------------------------------------------------------------------
-- characters
-- ---------------------------------------------------------------------------
CREATE POLICY read_visible ON public.characters FOR SELECT TO anon, authenticated
  USING (NOT is_hidden OR public.is_editor());
CREATE POLICY editor_insert ON public.characters FOR INSERT TO authenticated
  WITH CHECK (public.is_editor());
CREATE POLICY editor_update ON public.characters FOR UPDATE TO authenticated
  USING (public.is_editor()) WITH CHECK (public.is_editor());
CREATE POLICY admin_delete ON public.characters FOR DELETE TO authenticated
  USING (public.is_admin());

-- character_buddies: theo nhân vật cha
CREATE POLICY read_all ON public.character_buddies FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.characters c WHERE c.id = character_id));
CREATE POLICY editor_write ON public.character_buddies FOR ALL TO authenticated
  USING (public.is_editor()) WITH CHECK (public.is_editor());

-- ---------------------------------------------------------------------------
-- Bảng gắn patch: người xem không thấy bản ghi thuộc patch draft;
-- editor chỉ ghi bản ghi thuộc patch draft; admin ghi tất cả.
-- ---------------------------------------------------------------------------
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['character_tiers', 'kit_entries', 'builds', 'teams'] LOOP
    EXECUTE format('CREATE POLICY read_patched ON public.%I FOR SELECT TO anon, authenticated
                      USING (public.can_read_patched(valid_from_patch))', t);
    EXECUTE format('CREATE POLICY write_insert ON public.%I FOR INSERT TO authenticated
                      WITH CHECK (public.can_write_patched(valid_from_patch))', t);
    EXECUTE format('CREATE POLICY write_update ON public.%I FOR UPDATE TO authenticated
                      USING (public.can_write_patched(valid_from_patch))
                      WITH CHECK (public.can_write_patched(valid_from_patch))', t);
    EXECUTE format('CREATE POLICY write_delete ON public.%I FOR DELETE TO authenticated
                      USING (public.can_write_patched(valid_from_patch))', t);
  END LOOP;
END $$;

-- Bảng con của build: đi theo quyền của build cha
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['build_skills', 'build_armor', 'build_visages'] LOOP
    EXECUTE format('CREATE POLICY read_parent ON public.%I FOR SELECT TO anon, authenticated
                      USING (EXISTS (SELECT 1 FROM public.builds b WHERE b.id = build_id))', t);
    EXECUTE format('CREATE POLICY write_parent ON public.%I FOR ALL TO authenticated
                      USING (EXISTS (SELECT 1 FROM public.builds b WHERE b.id = build_id
                                       AND public.can_write_patched(b.valid_from_patch)))
                      WITH CHECK (EXISTS (SELECT 1 FROM public.builds b WHERE b.id = build_id
                                       AND public.can_write_patched(b.valid_from_patch)))', t);
  END LOOP;
END $$;

-- team_members: đi theo quyền của team cha
CREATE POLICY read_parent ON public.team_members FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.teams tm WHERE tm.id = team_id));
CREATE POLICY write_parent ON public.team_members FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.teams tm WHERE tm.id = team_id
                   AND public.can_write_patched(tm.valid_from_patch)))
  WITH CHECK (EXISTS (SELECT 1 FROM public.teams tm WHERE tm.id = team_id
                   AND public.can_write_patched(tm.valid_from_patch)));

-- ---------------------------------------------------------------------------
-- game_patches: người xem thấy patch đã publish; tạo/publish qua RPC (admin)
-- ---------------------------------------------------------------------------
CREATE POLICY read_public ON public.game_patches FOR SELECT TO anon, authenticated
  USING (status <> 'draft' OR public.is_editor());
CREATE POLICY admin_update ON public.game_patches FOR UPDATE TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- ---------------------------------------------------------------------------
-- profiles: mỗi người đọc/sửa tên của mình; admin đọc/sửa tất cả (đổi role)
-- ---------------------------------------------------------------------------
CREATE POLICY read_self_or_admin ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_admin());
CREATE POLICY update_self_or_admin ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_admin())
  WITH CHECK (id = auth.uid() OR public.is_admin());

-- Chỉ admin đổi role / vô hiệu hoá (kể cả của chính mình).
CREATE FUNCTION public.profiles_guard_role()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF (NEW.role IS DISTINCT FROM OLD.role OR NEW.is_disabled IS DISTINCT FROM OLD.is_disabled)
     AND auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Chỉ admin được đổi role' USING ERRCODE = 'insufficient_privilege';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_guard_role BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_guard_role();

-- ---------------------------------------------------------------------------
-- audit.log: editor/admin đọc; không ai ghi trực tiếp
-- ---------------------------------------------------------------------------
CREATE POLICY editor_read ON audit.log FOR SELECT TO authenticated
  USING (public.is_editor());

-- View để PostgREST (chỉ expose schema public) đọc lịch sử; RLS của audit.log vẫn áp dụng.
CREATE VIEW public.audit_log
WITH (security_invoker = true) AS
  SELECT l.*, p.version AS patch_version
  FROM audit.log l
  LEFT JOIN public.game_patches p ON p.id = l.patch_id;

REVOKE ALL ON public.audit_log FROM anon;
GRANT SELECT ON public.audit_log TO authenticated;
