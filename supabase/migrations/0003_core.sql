-- 0003 – người dùng, patch, nguồn, nhân vật, tier theo patch, kit
-- SPECS 5.4 (Người dùng và patch, Nhân vật), 5.5 (phiên bản theo patch)

-- ---------------------------------------------------------------------------
-- profiles: 1-1 với auth.users, tạo tự động khi có user mới
-- ---------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id           uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text,
  role         public.app_role NOT NULL DEFAULT 'viewer',
  is_disabled  boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    coalesce(NEW.raw_user_meta_data ->> 'name',
             NEW.raw_user_meta_data ->> 'user_name',
             split_part(NEW.email, '@', 1))
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE FUNCTION public.profiles_touch()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_touch BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_touch();

-- ---------------------------------------------------------------------------
-- game_patches
-- ---------------------------------------------------------------------------
CREATE TABLE public.game_patches (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  version      text NOT NULL UNIQUE,               -- '1.0.9'
  ord          int  NOT NULL UNIQUE,               -- 10009 – dùng để so sánh thứ tự
  season       text,                               -- 'S0'
  title        jsonb CHECK (public.is_i18n(title)),
  notes        jsonb CHECK (public.is_i18n(notes)),
  status       public.patch_status NOT NULL DEFAULT 'draft',
  released_on  date,
  published_at timestamptz,
  attributes   jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
SELECT public._attach_updated_at('public.game_patches');

-- Patch hiện tại = patch published có ord lớn nhất.
CREATE VIEW public.current_patch
WITH (security_invoker = true) AS
  SELECT *
  FROM public.game_patches
  WHERE status = 'published'
  ORDER BY ord DESC
  LIMIT 1;

-- Các hàm đọc ord bỏ qua RLS: người xem không thấy patch draft, nhưng vẫn
-- cần so sánh thứ tự khi bản ghi published đã bị "đóng" ở một patch draft.
CREATE FUNCTION public.patch_ord(p_id bigint)
RETURNS int
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ord FROM public.game_patches WHERE id = p_id;
$$;

CREATE FUNCTION public.patch_is_draft(p_id bigint)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce((SELECT status = 'draft' FROM public.game_patches WHERE id = p_id), false);
$$;

-- Bản ghi có hiệu lực ở patch P khi from.ord <= P.ord < to.ord (SPECS 5.5).
CREATE FUNCTION public.visible_at(from_id bigint, to_id bigint, patch_id bigint)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(
    public.patch_ord(from_id) <= public.patch_ord(patch_id)
    AND (to_id IS NULL OR public.patch_ord(to_id) > public.patch_ord(patch_id)),
    false);
$$;

-- Kiểm tra không chồng lấn khoảng patch giữa các bản ghi cùng khóa.
-- TG_ARGV = danh sách cột khóa (vd 'character_id' hoặc 'character_id','slug').
CREATE FUNCTION public.check_patch_overlap()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_from  int := public.patch_ord(NEW.valid_from_patch);
  v_to    int := public.patch_ord(NEW.valid_to_patch);
  v_cond  text := '';
  v_col   text;
  v_clash bigint;
BEGIN
  IF v_from IS NULL THEN
    RAISE EXCEPTION 'valid_from_patch % không tồn tại', NEW.valid_from_patch;
  END IF;
  IF NEW.valid_to_patch IS NOT NULL AND v_to <= v_from THEN
    RAISE EXCEPTION 'valid_to_patch phải sau valid_from_patch (bảng %, id %)', TG_TABLE_NAME, NEW.id;
  END IF;

  FOREACH v_col IN ARRAY TG_ARGV LOOP
    v_cond := v_cond || format(' AND t.%1$I IS NOT DISTINCT FROM ($1).%1$I', v_col);
  END LOOP;

  EXECUTE format(
    'SELECT t.id FROM %I.%I t
       WHERE t.id <> ($1).id %s
         AND public.patch_ord(t.valid_from_patch) < coalesce($3, 2147483647)
         AND coalesce(public.patch_ord(t.valid_to_patch), 2147483647) > $2
       LIMIT 1',
    TG_TABLE_SCHEMA, TG_TABLE_NAME, v_cond)
  INTO v_clash
  USING NEW, v_from, v_to;

  IF v_clash IS NOT NULL THEN
    RAISE EXCEPTION 'Khoảng patch chồng lấn với bản ghi % trong bảng %', v_clash, TG_TABLE_NAME
      USING ERRCODE = 'exclusion_violation';
  END IF;
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- sources
-- ---------------------------------------------------------------------------
CREATE TABLE public.sources (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  title       text NOT NULL,
  url         text,
  as_of       date,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
SELECT public._attach_updated_at('public.sources');

-- ---------------------------------------------------------------------------
-- characters
-- ---------------------------------------------------------------------------
CREATE TABLE public.characters (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug             text NOT NULL UNIQUE,
  name             text NOT NULL,
  rarity_id        bigint NOT NULL REFERENCES public.rarities (id),
  element_id       bigint NOT NULL REFERENCES public.elements (id),
  class_id         bigint NOT NULL REFERENCES public.adv_classes (id),
  weapon_type_id   bigint REFERENCES public.weapon_types (id),   -- NULL = mọi vũ khí
  is_protagonist   boolean NOT NULL DEFAULT false,
  class_note       jsonb CHECK (public.is_i18n(class_note)),
  summary          jsonb NOT NULL CHECK (public.is_i18n(summary)),
  obtain_note      jsonb CHECK (public.is_i18n(obtain_note)),
  insight_note     jsonb CHECK (public.is_i18n(insight_note)),
  equip_note       jsonb CHECK (public.is_i18n(equip_note)),
  release_patch_id bigint REFERENCES public.game_patches (id),
  sort             int NOT NULL DEFAULT 0,
  is_hidden        boolean NOT NULL DEFAULT false,
  attributes       jsonb NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
SELECT public._attach_updated_at('public.characters');

-- ---------------------------------------------------------------------------
-- character_tiers (gắn patch)
-- ---------------------------------------------------------------------------
CREATE TABLE public.character_tiers (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  character_id     bigint NOT NULL REFERENCES public.characters (id) ON DELETE CASCADE,
  tier_id          bigint NOT NULL REFERENCES public.tiers (id),
  source_id        bigint REFERENCES public.sources (id) ON DELETE SET NULL,
  note             jsonb CHECK (public.is_i18n(note)),
  valid_from_patch bigint NOT NULL REFERENCES public.game_patches (id),
  valid_to_patch   bigint REFERENCES public.game_patches (id),
  attributes       jsonb NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
SELECT public._attach_updated_at('public.character_tiers');

CREATE TRIGGER check_patch_overlap
  BEFORE INSERT OR UPDATE OF character_id, valid_from_patch, valid_to_patch ON public.character_tiers
  FOR EACH ROW EXECUTE FUNCTION public.check_patch_overlap('character_id');

-- ---------------------------------------------------------------------------
-- kit_entries (gắn patch)
-- ---------------------------------------------------------------------------
CREATE TABLE public.kit_entries (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  character_id     bigint NOT NULL REFERENCES public.characters (id) ON DELETE CASCADE,
  ord              int NOT NULL DEFAULT 0,
  kind             text NOT NULL DEFAULT 'note',
    -- 'passive','skill1','skill2','skill3','ultimate','squadmate','coop','note' (text để game thêm loại mới)
  title            jsonb NOT NULL CHECK (public.is_i18n(title)),
  body             jsonb NOT NULL CHECK (public.is_i18n(body)),
  valid_from_patch bigint NOT NULL REFERENCES public.game_patches (id),
  valid_to_patch   bigint REFERENCES public.game_patches (id),
  attributes       jsonb NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL
);
SELECT public._attach_updated_at('public.kit_entries');

-- Index (SPECS 5.9)
CREATE INDEX character_tiers_char_from_idx ON public.character_tiers (character_id, valid_from_patch);
CREATE INDEX kit_entries_char_idx ON public.kit_entries (character_id, ord);
CREATE INDEX characters_sort_idx ON public.characters (sort);
