-- 0002 – bảng danh mục (lookup) + giá trị khởi tạo
-- SPECS 5.1 #3: danh mục game có thể mở rộng → bảng tra cứu, không ENUM.
-- Mọi bảng có cột chung (SPECS 5.2).

CREATE TABLE public.elements (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        jsonb NOT NULL CHECK (public.is_i18n(name)),
  color       text NOT NULL,
  color_light text NOT NULL,
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.weapon_types (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        jsonb NOT NULL CHECK (public.is_i18n(name)),
  glyph       text,
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.adv_classes (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        jsonb NOT NULL CHECK (public.is_i18n(name)),
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.armor_slots (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        jsonb NOT NULL CHECK (public.is_i18n(name)),
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.visage_slots (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,
  name        jsonb NOT NULL CHECK (public.is_i18n(name)),
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.rarities (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,          -- 'SSR', 'SR', 'R'
  sort        int NOT NULL DEFAULT 0,
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

CREATE TABLE public.tiers (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug        text NOT NULL UNIQUE,          -- 'SS' … 'C'
  sort        int NOT NULL DEFAULT 0,
  color       text NOT NULL,                 -- giá trị CSS background (có thể là gradient)
  attributes  jsonb NOT NULL DEFAULT '{}',
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  created_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL DEFAULT auth.uid(),
  updated_by  uuid REFERENCES auth.users (id) ON DELETE SET NULL
);

SELECT public._attach_updated_at(t)
FROM unnest(ARRAY[
  'public.elements', 'public.weapon_types', 'public.adv_classes', 'public.armor_slots',
  'public.visage_slots', 'public.rarities', 'public.tiers'
]::regclass[]) AS t;

-- ---------------------------------------------------------------------------
-- Giá trị khởi tạo (SPECS 9.1, 5.10)
-- ---------------------------------------------------------------------------
INSERT INTO public.elements (slug, name, color, color_light, sort) VALUES
  ('fire',    '{"vi":"Lửa","en":"Fire"}',         '#e8522c', '#ffb35c', 1),
  ('water',   '{"vi":"Nước","en":"Water"}',       '#2f7fd6', '#8cc4ff', 2),
  ('thunder', '{"vi":"Sấm","en":"Thunder"}',      '#e0ae0c', '#ffe27a', 3),
  ('ice',     '{"vi":"Băng","en":"Ice"}',         '#3fb6c9', '#bdf3ff', 4),
  ('dragon',  '{"vi":"Rồng","en":"Dragon"}',      '#7a3fc0', '#c9a2ff', 5),
  ('all',     '{"vi":"Mọi hệ","en":"All elements"}', '#8a7a62', '#e8c77a', 9);

INSERT INTO public.weapon_types (slug, name, glyph, sort) VALUES
  ('gs',     '{"vi":"Great Sword","en":"Great Sword"}',   'gs',     1),
  ('ls',     '{"vi":"Long Sword","en":"Long Sword"}',     'ls',     2),
  ('db',     '{"vi":"Dual Blades","en":"Dual Blades"}',   'db',     3),
  ('hammer', '{"vi":"Hammer","en":"Hammer"}',             'hammer', 4),
  ('lance',  '{"vi":"Lance","en":"Lance"}',               'lance',  5),
  ('cb',     '{"vi":"Charge Blade","en":"Charge Blade"}', 'cb',     6),
  ('bow',    '{"vi":"Bow","en":"Bow"}',                   'bow',    7),
  ('hbg',    '{"vi":"Heavy Bowgun","en":"Heavy Bowgun"}', 'hbg',    8);

INSERT INTO public.adv_classes (slug, name, sort) VALUES
  ('assault',   '{"vi":"Assault","en":"Assault"}',     1),
  ('disruptor', '{"vi":"Disruptor","en":"Disruptor"}', 2),
  ('support',   '{"vi":"Support","en":"Support"}',     3),
  ('all',       '{"vi":"Mọi class","en":"All classes"}', 9);

INSERT INTO public.armor_slots (slug, name, sort) VALUES
  ('head',  '{"vi":"Đầu","en":"Head"}',   1),
  ('chest', '{"vi":"Thân","en":"Chest"}', 2),
  ('arms',  '{"vi":"Tay","en":"Arms"}',   3),
  ('waist', '{"vi":"Eo","en":"Waist"}',   4),
  ('legs',  '{"vi":"Chân","en":"Legs"}',  5);

INSERT INTO public.visage_slots (slug, name, sort) VALUES
  ('core', '{"vi":"Core","en":"Core"}',       1),
  ('set2', '{"vi":"Set 2 món","en":"2-piece set"}', 2),
  ('set4', '{"vi":"Set 4 món","en":"4-piece set"}', 3);

INSERT INTO public.rarities (slug, sort) VALUES
  ('SSR', 1), ('SR', 2), ('R', 3);

INSERT INTO public.tiers (slug, sort, color) VALUES
  ('SS', 1, 'linear-gradient(135deg,#ffe7a6,#c9932f)'),
  ('S',  2, 'linear-gradient(135deg,#f1d6ff,#b77be8)'),
  ('A',  3, 'linear-gradient(135deg,#bfe9ff,#4fa3d9)'),
  ('B',  4, '#9fb0c4'),
  ('C',  5, '#6d7889');
