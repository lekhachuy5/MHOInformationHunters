-- 0004 – thư viện (skill, vũ khí, giáp, visage, buddy), build, team
-- SPECS 5.4 (Thư viện, Build, Team)

-- ---------------------------------------------------------------------------
-- Thư viện
-- ---------------------------------------------------------------------------
CREATE TABLE public.armor_skills (
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug         text NOT NULL UNIQUE,
  name         text NOT NULL,
  max_level    int NOT NULL DEFAULT 7 CHECK (max_level BETWEEN 1 AND 20),
  is_core      boolean NOT NULL DEFAULT false,
  is_set_skill boolean NOT NULL DEFAULT false,
  description  jsonb CHECK (public.is_i18n(description)),
  attributes   jsonb NOT NULL DEFAULT '{}',
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  created_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.weapons (
  id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug           text NOT NULL UNIQUE,
  name           text NOT NULL,
  weapon_type_id bigint NOT NULL REFERENCES public.weapon_types (id),
  element_id     bigint REFERENCES public.elements (id),
  attack         int,
  element_value  int,
  affinity       numeric(5,2),
  sharpness      text,
  rank           text,                      -- 'IV', 'VI'
  attributes     jsonb NOT NULL DEFAULT '{}',   -- đạn HBG, ghi chú…
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  created_by     uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by     uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.armor_pieces (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  slot_id     bigint NOT NULL REFERENCES public.armor_slots (id),
  set_name    text,
  rank        text,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.armor_piece_skills (
  armor_piece_id bigint NOT NULL REFERENCES public.armor_pieces (id) ON DELETE CASCADE,
  skill_id       bigint NOT NULL REFERENCES public.armor_skills (id) ON DELETE CASCADE,
  level          int NOT NULL DEFAULT 1,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  updated_by     uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (armor_piece_id, skill_id)
);

CREATE TABLE public.visages (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  slot_id     bigint NOT NULL REFERENCES public.visage_slots (id),
  season      text,
  note        jsonb CHECK (public.is_i18n(note)),
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.buddies (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        text NOT NULL,
  rarity_id   bigint REFERENCES public.rarities (id),
  class_id    bigint REFERENCES public.adv_classes (id),
  tier_id     bigint REFERENCES public.tiers (id),
  effect      jsonb CHECK (public.is_i18n(effect)),
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- Build (gắn patch)
-- ---------------------------------------------------------------------------
CREATE TABLE public.builds (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  character_id     bigint NOT NULL REFERENCES public.characters (id) ON DELETE CASCADE,
  slug             text NOT NULL,
  ord              int NOT NULL DEFAULT 0,
  name             jsonb NOT NULL CHECK (public.is_i18n(name)),
  when_to_use      jsonb CHECK (public.is_i18n(when_to_use)),
  rationale        jsonb CHECK (public.is_i18n(rationale)),
  target           text NOT NULL DEFAULT 'normal' CHECK (target IN ('normal', 'radiant')),
  element_id       bigint REFERENCES public.elements (id),
  weapon_id        bigint REFERENCES public.weapons (id),
  weapon_label     jsonb CHECK (public.is_i18n(weapon_label)),
  is_inferred      boolean NOT NULL DEFAULT false,
  source_id        bigint REFERENCES public.sources (id) ON DELETE SET NULL,
  valid_from_patch bigint NOT NULL REFERENCES public.game_patches (id),
  valid_to_patch   bigint REFERENCES public.game_patches (id),
  attributes       jsonb NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT builds_weapon_present CHECK (weapon_id IS NOT NULL OR weapon_label IS NOT NULL),
  CONSTRAINT builds_unique_per_patch UNIQUE (character_id, slug, valid_from_patch)
);

CREATE TRIGGER check_patch_overlap
  BEFORE INSERT OR UPDATE OF character_id, slug, valid_from_patch, valid_to_patch ON public.builds
  FOR EACH ROW EXECUTE FUNCTION public.check_patch_overlap('character_id', 'slug');

CREATE TABLE public.build_skills (
  build_id   bigint NOT NULL REFERENCES public.builds (id) ON DELETE CASCADE,
  skill_id   bigint NOT NULL REFERENCES public.armor_skills (id),
  level      int,                              -- NULL = skill set / chưa rõ level
  ord        int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (build_id, skill_id)
);

CREATE TABLE public.build_armor (
  build_id       bigint NOT NULL REFERENCES public.builds (id) ON DELETE CASCADE,
  slot_id        bigint NOT NULL REFERENCES public.armor_slots (id),
  armor_piece_id bigint REFERENCES public.armor_pieces (id),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  updated_by     uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (build_id, slot_id)
);

CREATE FUNCTION public.check_build_armor_slot()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.armor_piece_id IS NOT NULL
     AND (SELECT slot_id FROM public.armor_pieces WHERE id = NEW.armor_piece_id) IS DISTINCT FROM NEW.slot_id THEN
    RAISE EXCEPTION 'Món giáp % không thuộc ô %', NEW.armor_piece_id, NEW.slot_id
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER check_build_armor_slot
  BEFORE INSERT OR UPDATE ON public.build_armor
  FOR EACH ROW EXECUTE FUNCTION public.check_build_armor_slot();

CREATE TABLE public.build_visages (
  build_id    bigint NOT NULL REFERENCES public.builds (id) ON DELETE CASCADE,
  slot_id     bigint NOT NULL REFERENCES public.visage_slots (id),
  visage_id   bigint NOT NULL REFERENCES public.visages (id),
  is_inferred boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (build_id, slot_id)
);

CREATE TABLE public.character_buddies (
  character_id bigint NOT NULL REFERENCES public.characters (id) ON DELETE CASCADE,
  buddy_id     bigint NOT NULL REFERENCES public.buddies (id) ON DELETE CASCADE,
  note         jsonb CHECK (public.is_i18n(note)),
  ord          int NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (character_id, buddy_id)
);

-- ---------------------------------------------------------------------------
-- Team (gắn patch)
-- ---------------------------------------------------------------------------
CREATE TABLE public.teams (
  id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug             text NOT NULL,
  name             jsonb NOT NULL CHECK (public.is_i18n(name)),
  element_id       bigint NOT NULL REFERENCES public.elements (id),
  is_f2p           boolean NOT NULL DEFAULT false,
  note             jsonb CHECK (public.is_i18n(note)),
  swaps            jsonb CHECK (public.is_i18n(swaps)),
  ord              int NOT NULL DEFAULT 0,
  valid_from_patch bigint NOT NULL REFERENCES public.game_patches (id),
  valid_to_patch   bigint REFERENCES public.game_patches (id),
  attributes       jsonb NOT NULL DEFAULT '{}',
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  created_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by       uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  CONSTRAINT teams_unique_per_patch UNIQUE (slug, valid_from_patch)
);

CREATE TRIGGER check_patch_overlap
  BEFORE INSERT OR UPDATE OF slug, valid_from_patch, valid_to_patch ON public.teams
  FOR EACH ROW EXECUTE FUNCTION public.check_patch_overlap('slug');

CREATE TABLE public.team_members (
  team_id      bigint NOT NULL REFERENCES public.teams (id) ON DELETE CASCADE,
  slot         int NOT NULL CHECK (slot BETWEEN 1 AND 4),
  character_id bigint REFERENCES public.characters (id) ON DELETE SET NULL,   -- NULL = slot tự do
  is_main      boolean NOT NULL DEFAULT false,
  note         jsonb CHECK (public.is_i18n(note)),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now(),
  updated_by   uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  PRIMARY KEY (team_id, slot)
);

-- Ràng buộc deferred: mỗi team đúng 4 slot, đúng 1 MAIN (kiểm khi COMMIT).
CREATE FUNCTION public.check_team_shape()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_team  bigint;
  v_slots int;
  v_mains int;
BEGIN
  IF TG_TABLE_NAME = 'teams' THEN
    v_team := NEW.id;
  ELSIF TG_OP = 'DELETE' THEN
    v_team := OLD.team_id;
  ELSE
    v_team := NEW.team_id;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.teams WHERE id = v_team) THEN
    RETURN NULL;   -- team đã bị xoá
  END IF;
  SELECT count(*), count(*) FILTER (WHERE is_main)
    INTO v_slots, v_mains
    FROM public.team_members WHERE team_id = v_team;
  IF v_slots <> 4 OR v_mains <> 1 THEN
    RAISE EXCEPTION 'Team % phải có đúng 4 slot và 1 MAIN (đang có % slot, % MAIN)', v_team, v_slots, v_mains
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NULL;
END;
$$;

CREATE CONSTRAINT TRIGGER team_shape_members
  AFTER INSERT OR UPDATE OR DELETE ON public.team_members
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.check_team_shape();

CREATE CONSTRAINT TRIGGER team_shape_team
  AFTER INSERT ON public.teams
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.check_team_shape();

-- ---------------------------------------------------------------------------
-- updated_at + index
-- ---------------------------------------------------------------------------
SELECT public._attach_updated_at(t)
FROM unnest(ARRAY[
  'public.armor_skills', 'public.weapons', 'public.armor_pieces', 'public.armor_piece_skills',
  'public.visages', 'public.buddies', 'public.builds', 'public.build_skills', 'public.build_armor',
  'public.build_visages', 'public.character_buddies', 'public.teams', 'public.team_members'
]::regclass[]) AS t;

CREATE INDEX builds_char_from_idx ON public.builds (character_id, valid_from_patch);
CREATE INDEX team_members_char_idx ON public.team_members (character_id);
CREATE INDEX build_skills_skill_idx ON public.build_skills (skill_id);
CREATE INDEX build_armor_piece_idx ON public.build_armor (armor_piece_id);
CREATE INDEX build_visages_visage_idx ON public.build_visages (visage_id);
CREATE INDEX weapons_type_idx ON public.weapons (weapon_type_id);
CREATE INDEX armor_pieces_slot_idx ON public.armor_pieces (slot_id);
