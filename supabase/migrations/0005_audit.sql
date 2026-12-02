-- 0005 – audit log (lịch sử thay đổi) bằng trigger Postgres
-- SPECS 5.6

CREATE SCHEMA audit;

CREATE TABLE audit.log (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at             timestamptz NOT NULL DEFAULT now(),
  actor          uuid,
  actor_name     text,
  table_name     text NOT NULL,
  row_key        jsonb NOT NULL,
  action         public.audit_action NOT NULL,
  old_data       jsonb,
  new_data       jsonb,
  changed_fields text[],
  character_id   bigint,
  patch_id       bigint,
  reason         text,
  tx_id          bigint NOT NULL DEFAULT txid_current()
);

CREATE INDEX log_character_at_idx ON audit.log (character_id, at DESC);
CREATE INDEX log_table_at_idx     ON audit.log (table_name, at DESC);
CREATE INDEX log_patch_idx        ON audit.log (patch_id);
CREATE INDEX log_tx_idx           ON audit.log (tx_id);
CREATE INDEX log_row_idx          ON audit.log (table_name, row_key);

-- Giải mã header x-change-reason (client gửi bằng encodeURIComponent vì header HTTP chỉ nhận ASCII).
CREATE FUNCTION audit.url_decode(value text)
RETURNS text
LANGUAGE plpgsql IMMUTABLE
AS $$
DECLARE
  v_bytes bytea := ''::bytea;
  v_part  text[];
BEGIN
  IF value IS NULL THEN
    RETURN NULL;
  END IF;
  FOR v_part IN SELECT regexp_matches(value, '(%[0-9A-Fa-f]{2})|([^%]+|%)', 'g') LOOP
    IF v_part[1] IS NOT NULL THEN
      v_bytes := v_bytes || decode(substr(v_part[1], 2), 'hex');
    ELSE
      v_bytes := v_bytes || convert_to(v_part[2], 'UTF8');
    END IF;
  END LOOP;
  RETURN convert_from(v_bytes, 'UTF8');
EXCEPTION WHEN others THEN
  RETURN value;   -- không giải mã được thì giữ nguyên
END;
$$;

-- Lý do thay đổi: ưu tiên GUC audit.reason (do RPC đặt), sau đó header x-change-reason.
CREATE FUNCTION audit.current_reason()
RETURNS text
LANGUAGE sql STABLE
AS $$
  SELECT coalesce(
    nullif(current_setting('audit.reason', true), ''),
    audit.url_decode(nullif(current_setting('request.headers', true), '')::json ->> 'x-change-reason')
  );
$$;

-- Patch gắn với một thay đổi: patch của bản ghi (valid_from_patch) nếu có,
-- nếu không thì patch draft đang mở, nếu không nữa thì patch hiện tại.
CREATE FUNCTION audit.context_patch(rec jsonb)
RETURNS bigint
LANGUAGE sql STABLE
SET search_path = public
AS $$
  SELECT coalesce(
    (rec ->> 'valid_from_patch')::bigint,
    (SELECT id FROM public.game_patches WHERE status = 'draft' ORDER BY ord DESC LIMIT 1),
    (SELECT id FROM public.game_patches WHERE status = 'published' ORDER BY ord DESC LIMIT 1)
  );
$$;

CREATE FUNCTION audit.log_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, audit
AS $$
DECLARE
  v_old      jsonb;
  v_new      jsonb;
  v_rec      jsonb;
  v_changed  text[];
  v_pk       text[];
  v_key      jsonb;
  v_char     bigint;
  v_actor    uuid := auth.uid();
  v_name     text;
BEGIN
  -- Seed/backfill chạy bằng kết nối trực tiếp (không qua PostgREST) có thể tắt audit.
  IF current_setting('audit.skip', true) = 'on' AND session_user <> 'authenticator' THEN
    RETURN NULL;
  END IF;

  IF TG_OP IN ('UPDATE', 'DELETE') THEN v_old := to_jsonb(OLD); END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN v_new := to_jsonb(NEW); END IF;
  v_rec := coalesce(v_new, v_old);

  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(k ORDER BY k) INTO v_changed
    FROM jsonb_object_keys(v_new) AS k
    WHERE k NOT IN ('updated_at', 'updated_by')
      AND (v_new -> k) IS DISTINCT FROM (v_old -> k);
    IF v_changed IS NULL THEN
      RETURN NULL;   -- UPDATE không đổi gì
    END IF;
  END IF;

  -- Khóa chính của dòng
  SELECT array_agg(a.attname::text ORDER BY array_position(i.indkey::int2[], a.attnum))
    INTO v_pk
  FROM pg_index i
  JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = ANY (i.indkey::int2[])
  WHERE i.indrelid = TG_RELID AND i.indisprimary;

  SELECT jsonb_object_agg(k, v_rec -> k) INTO v_key FROM unnest(v_pk) AS k;

  -- Nhân vật liên quan (để xem lịch sử theo nhân vật)
  v_char := CASE
    WHEN TG_TABLE_NAME = 'characters' THEN (v_rec ->> 'id')::bigint
    WHEN v_rec ? 'character_id' THEN (v_rec ->> 'character_id')::bigint
    WHEN v_rec ? 'build_id' THEN (SELECT character_id FROM public.builds WHERE id = (v_rec ->> 'build_id')::bigint)
    ELSE NULL
  END;

  IF v_actor IS NOT NULL THEN
    SELECT display_name INTO v_name FROM public.profiles WHERE id = v_actor;
  ELSE
    v_name := 'system';
  END IF;

  INSERT INTO audit.log (actor, actor_name, table_name, row_key, action, old_data, new_data,
                         changed_fields, character_id, patch_id, reason)
  VALUES (v_actor, v_name, TG_TABLE_NAME, v_key, TG_OP::public.audit_action, v_old, v_new,
          v_changed, v_char, audit.context_patch(v_rec), audit.current_reason());

  RETURN NULL;
END;
$$;

-- Gắn trigger audit vào một bảng. Bảng nội dung mới PHẢI gọi hàm này (test pgTAP kiểm).
CREATE FUNCTION audit.attach(tbl regclass)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  EXECUTE format(
    'CREATE TRIGGER audit_log_change AFTER INSERT OR UPDATE OR DELETE ON %s
       FOR EACH ROW EXECUTE FUNCTION audit.log_change()', tbl);
END;
$$;

SELECT audit.attach(t)
FROM unnest(ARRAY[
  -- người dùng + patch
  'public.profiles', 'public.game_patches', 'public.sources',
  -- danh mục
  'public.elements', 'public.weapon_types', 'public.adv_classes', 'public.armor_slots',
  'public.visage_slots', 'public.rarities', 'public.tiers',
  -- nhân vật
  'public.characters', 'public.character_tiers', 'public.kit_entries', 'public.character_buddies',
  -- thư viện
  'public.armor_skills', 'public.weapons', 'public.armor_pieces', 'public.armor_piece_skills',
  'public.visages', 'public.buddies',
  -- build + team
  'public.builds', 'public.build_skills', 'public.build_armor', 'public.build_visages',
  'public.teams', 'public.team_members'
]::regclass[]) AS t;

-- Chỉ trigger được ghi; không ai UPDATE/DELETE log.
REVOKE ALL ON SCHEMA audit FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA audit FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA audit FROM PUBLIC;
GRANT USAGE ON SCHEMA audit TO authenticated;
GRANT SELECT ON audit.log TO authenticated;
GRANT EXECUTE ON FUNCTION audit.log_change() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION audit.current_reason() TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION audit.url_decode(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION audit.context_patch(jsonb) TO anon, authenticated, service_role;
