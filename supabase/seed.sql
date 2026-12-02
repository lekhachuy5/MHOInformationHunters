-- File sinh tự động bởi scripts/seed.ts từ seed-data.json (2026-12-02). KHÔNG sửa tay.
-- Chạy: npm run db:seed (hoặc supabase db reset).
BEGIN;
SET LOCAL audit.skip = 'on';

-- Patch
INSERT INTO public.game_patches (version, ord, season, title, status, released_on, published_at)
VALUES ('1.0.9', 10009, 'S0', '{"vi":"Season 0 – nửa sau (Freya, Stylia)","en":"Season 0 – second half (Freya, Stylia)"}'::jsonb, 'published', '2026-11-27', now())
ON CONFLICT (version) DO UPDATE SET ord = EXCLUDED.ord, season = EXCLUDED.season, title = EXCLUDED.title;

-- Nguồn
INSERT INTO public.sources (slug, title, url, as_of) VALUES
  ('gamewith-tier-list', 'GameWith – Adventurer Tier List', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/adventurer-tier-list', '2026-12-01'),
  ('gamewith-best-builds', 'GameWith – Best builds', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-builds', '2026-12-01'),
  ('gamewith-best-team', 'GameWith – Best Team', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-team', '2026-12-01'),
  ('gamewith-best-sr', 'GameWith – Best SR Adventurers', 'https://gamewith.ai/monster-hunter-outlanders/en/articles/best-sr-adventurers', '2026-12-01'),
  ('mhwiki-adventurers', 'Monster Hunter Wiki – Adventurers', 'https://www.monsterhunterwiki.org/wiki/Adventurers', '2026-12-01'),
  ('axeetech-tier-list', 'AxeeTech – Tier List', 'https://axeetech.com/?p=118484', '2026-11-08'),
  ('grindnstrat-buddy-tier-list', 'Grind n Strat – Buddy Tier List', 'https://grindnstrat.com/?p=9371', '2026-11-01'),
  ('gamingdeputy-haze-guide', 'Gaming Deputy – Haze guide', 'https://www.gamingdeputy.com/france/monster-hunter-outlanders-haze-guide/', '2026-11-01')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title, url = EXCLUDED.url, as_of = EXCLUDED.as_of;

-- Skill trang bị
INSERT INTO public.armor_skills (slug, name, max_level, is_core, is_set_skill, description) VALUES
  ('fire-damage-up', 'Fire Damage Up', 7, true, false, '{"vi":"Tăng sát thương hệ Lửa. Lv7 là mức tối đa; skill lõi của mọi build Lửa vs quái Radiant."}'::jsonb),
  ('water-damage-up', 'Water Damage Up', 7, true, false, '{"vi":"Tăng sát thương hệ Nước. Max Lv7."}'::jsonb),
  ('thunder-damage-up', 'Thunder Damage Up', 7, true, false, '{"vi":"Tăng sát thương hệ Sấm. Max Lv7."}'::jsonb),
  ('ice-damage-up', 'Ice Damage Up', 7, true, false, '{"vi":"Tăng sát thương hệ Băng. Max Lv7."}'::jsonb),
  ('dragon-damage-up', 'Dragon Damage Up', 7, true, false, '{"vi":"Tăng sát thương hệ Rồng. Max Lv7."}'::jsonb),
  ('counter-boost', 'Counter Boost', 7, true, false, '{"vi":"Tăng damage khi phản đòn. Hợp nhân vật có kit phản đòn (Midori, Ouyang Varen). Max lên còn cộng thêm chỉ số hệ."}'::jsonb),
  ('spirit-bind-blade', 'Spirit Bind Blade', 7, true, false, '{"vi":"Skill dành cho Long Sword; max lên cộng thêm chỉ số hệ. Midori/Ryunosuke giữ nó luôn bật."}'::jsonb),
  ('flash-draw', 'Flash Draw', 7, true, false, '{"vi":"Tăng damage đòn rút kiếm (Iai Slash). Build giả định Iai Slash là đòn chính."}'::jsonb),
  ('charge-enhancement', 'Charge Enhancement', 7, true, false, '{"vi":"Tăng sức mạnh đòn tụ lực (Great Sword, Hammer)."}'::jsonb),
  ('wrecker', 'Wrecker', 7, true, false, '{"vi":"Skill chỉ có ở Great Sword: tăng damage khi làm quái loạng choạng hoặc phá bộ phận. Max lên cộng thêm chỉ số hệ."}'::jsonb),
  ('immovable-stance', 'Immovable Stance', 7, false, false, '{"vi":"Tăng damage khi bị trúng đòn trong lúc tackle (Great Sword)."}'::jsonb),
  ('combo-enhancement', 'Combo Enhancement', 7, true, false, '{"vi":"Tăng damage theo combo; Lv7 cho +50 chỉ số hệ. Rất hợp Dual Blades, và dễ giữ hơn Airborne cho Pepper."}'::jsonb),
  ('demonic-strength', 'Demonic Strength', 7, true, false, '{"vi":"Skill Dual Blades, đi cặp với Combo Enhancement trong mọi build DB."}'::jsonb),
  ('weakspot-exploit', 'Weakspot Exploit', 7, true, false, '{"vi":"Tăng Affinity khi đánh trúng điểm yếu."}'::jsonb),
  ('weakspot-follow-up', 'Weakspot Follow-Up', 7, false, false, '{"vi":"Skill phụ tăng damage đánh điểm yếu, thường đi kèm build Lance/GS."}'::jsonb),
  ('offensive-defense', 'Offensive Defense', 7, true, false, '{"vi":"Kích hoạt khi Perfect Guard, mở đường cho đòn phản. Hợp Luxheart, Arkaya."}'::jsonb),
  ('pierce', 'Pierce', 7, true, false, '{"vi":"Skill Lance; max lên cộng chỉ số hệ và damage."}'::jsonb),
  ('guard-technique', 'Guard Technique', 7, false, false, '{"vi":"Hỗ trợ đỡ đòn cho vũ khí có khiên."}'::jsonb),
  ('charged-power-shot', 'Charged Power Shot', 7, true, false, '{"vi":"Tăng damage phát bắn tụ lực của Bow. Luôn giữ thanh charge."}'::jsonb),
  ('bow-skill-boost', 'Bow Skill Boost', 7, true, false, '{"vi":"Skill Bow; max lên tăng chỉ số hệ."}'::jsonb),
  ('ammo-enhancement', 'Ammo Enhancement', 7, true, false, '{"vi":"Tăng sát thương đạn hệ và đạn thường của Heavy Bowgun."}'::jsonb),
  ('capacity-boost', 'Capacity Boost', 7, true, false, '{"vi":"Skill sát thương dễ kích hoạt, nền cho build HBG all-round."}'::jsonb),
  ('unshaken-resolve', 'Unshaken Resolve', 7, true, false, '{"vi":"Skill sát thương cộng dồn; luôn kèm trong build Fated Adventurer."}'::jsonb),
  ('critical-element', 'Critical Element', 7, true, false, '{"vi":"Tăng sát thương chí mạng hệ; ăn theo Affinity nên cần né vũ khí Affinity âm. Set Radiant Pink Rathian max skill này."}'::jsonb),
  ('intimidation', 'Intimidation', 7, true, false, '{"vi":"Skill mạnh nhất cho Hammer: dùng khi nhắm đầu để tích stun."}'::jsonb),
  ('bento-lover', 'Bento Lover', 7, true, false, '{"vi":"Skill 1 của Ryunosuke kích hoạt nó, nên max lên Lv7."}'::jsonb),
  ('instinct', 'Instinct', 7, false, false, '{"vi":"Giúp đòn không bị dội (deflect)."}'::jsonb),
  ('breaker', 'Breaker', 7, false, false, '{"vi":"Giúp phá bộ phận quái dễ hơn."}'::jsonb),
  ('blessing', 'Blessing', 7, false, false, '{"vi":"Skill sinh tồn/tiện ích."}'::jsonb),
  ('grace-under-pressure', 'Grace Under Pressure', 7, false, false, '{"vi":"Skill tiện ích đi kèm nhiều build Fated Adventurer."}'::jsonb),
  ('recovery-booster', 'Recovery Booster', 7, false, false, NULL),
  ('health-boost', 'Health Boost', 7, false, false, NULL),
  ('insight', 'Insight', 7, false, false, NULL),
  ('hunting-instinct', 'Hunting Instinct', 7, false, false, NULL),
  ('health-cycle', 'Health Cycle', 7, false, false, NULL),
  ('suppression-recovery', 'Suppression Recovery', 7, false, false, NULL),
  ('quick-bite', 'Quick-Bite', 7, false, false, NULL),
  ('adversity', 'Adversity', 7, false, false, NULL),
  ('deterrence', 'Deterrence', 7, false, false, NULL),
  ('unleashed', 'Unleashed', 7, false, false, NULL),
  ('fearless', 'Fearless', 7, false, false, NULL),
  ('health-recovery', 'Health Recovery', 7, false, false, NULL),
  ('relentless-pursuit', 'Relentless Pursuit', 7, false, false, NULL),
  ('roar-resistance', 'Roar Resistance', 7, false, false, NULL),
  ('stun-resistance', 'Stun Resistance', 7, false, false, NULL),
  ('ballistics', 'Ballistics', 7, false, false, NULL),
  ('botanical-expert', 'Botanical Expert', 7, false, false, NULL),
  ('battle-spirit', 'Battle Spirit', 7, false, false, NULL),
  ('kulu-ya-kus-skill', 'Kulu-Ya-Ku''s Skill', 1, false, true, NULL),
  ('fire-resistance', 'Fire Resistance', 7, false, false, NULL),
  ('flinching-free', 'Flinching-Free', 7, false, false, NULL),
  ('great-girross-command', 'Great Girros''s Command', 1, false, true, NULL),
  ('wilds-mastery', 'Wilds Mastery', 1, false, true, NULL),
  ('pukei-pukei-territory', 'Pukei-Pukei Territory', 1, false, true, NULL),
  ('flawless', 'Flawless', 7, false, false, NULL),
  ('improviser', 'Improviser', 7, false, false, NULL),
  ('diabloss-footing', 'Diablos''s Footing', 1, false, true, NULL),
  ('paolumus-presence', 'Paolumu''s Presence', 1, false, true, NULL),
  ('radobaans-bulwark', 'Radobaan''s Bulwark', 1, false, true, NULL),
  ('silence-of-the-veins', 'Silence of the Veins', 1, false, true, NULL),
  ('rejuvenation', 'Rejuvenation', 7, false, false, NULL)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, is_core = EXCLUDED.is_core,
  is_set_skill = EXCLUDED.is_set_skill, max_level = EXCLUDED.max_level,
  description = coalesce(EXCLUDED.description, public.armor_skills.description);

-- Vũ khí
INSERT INTO public.weapons (slug, name, weapon_type_id, element_id, element_value, affinity, rank, attributes) VALUES
  ('power-shooter-vi', 'Power Shooter VI', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'fire'), NULL, NULL, 'VI', '{}'::jsonb),
  ('arma-destroyer-vi', 'Arma Destroyer VI', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'thunder'), NULL, NULL, 'VI', '{}'::jsonb),
  ('radiant-water-cannon-vi', 'Radiant Water Cannon VI', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'water'), NULL, NULL, 'VI', '{}'::jsonb),
  ('griffon-blazooka-vi', 'Griffon Blazooka VI', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'ice'), NULL, -8, 'VI', '{}'::jsonb),
  ('blacksteel-cannon-vi', 'Blacksteel Cannon VI', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'dragon'), NULL, NULL, 'VI', '{}'::jsonb),
  ('radiant-rathslinger-v', 'Radiant Rathslinger V', (SELECT id FROM public.weapon_types WHERE slug = 'bow'), (SELECT id FROM public.elements WHERE slug = 'fire'), NULL, NULL, 'V', '{}'::jsonb),
  ('radiant-stealer-vi', 'Radiant Stealer VI', (SELECT id FROM public.weapon_types WHERE slug = 'ls'), (SELECT id FROM public.elements WHERE slug = 'ice'), NULL, NULL, 'VI', '{}'::jsonb),
  ('radiant-red-wing-vi', 'Radiant Red Wing VI', (SELECT id FROM public.weapon_types WHERE slug = 'gs'), (SELECT id FROM public.elements WHERE slug = 'fire'), NULL, 3, 'VI', '{}'::jsonb),
  ('wyvern-blade-blood-iv', 'Wyvern Blade "Blood" IV', (SELECT id FROM public.weapon_types WHERE slug = 'ls'), (SELECT id FROM public.elements WHERE slug = 'fire'), 249, 4.8, 'IV', '{}'::jsonb),
  ('blacksteel-twins-iv', 'Blacksteel Twins IV', (SELECT id FROM public.weapon_types WHERE slug = 'db'), (SELECT id FROM public.elements WHERE slug = 'dragon'), 255, NULL, 'IV', '{}'::jsonb),
  ('radiant-water-cannon-iv', 'Radiant Water Cannon IV', (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), (SELECT id FROM public.elements WHERE slug = 'water'), 261, NULL, 'IV', '{"ammo":["Normal ×8","Slicing ×3"]}'::jsonb),
  ('radiant-kadachi-strikebow-iv', 'Radiant Kadachi Strikebow IV', (SELECT id FROM public.weapon_types WHERE slug = 'bow'), (SELECT id FROM public.elements WHERE slug = 'thunder'), 263, 2.4, 'IV', '{}'::jsonb),
  ('blacksteel-lance-iv', 'Blacksteel Lance IV', (SELECT id FROM public.weapon_types WHERE slug = 'lance'), (SELECT id FROM public.elements WHERE slug = 'dragon'), 261, NULL, 'IV', '{}'::jsonb),
  ('radiant-water-shot-iv', 'Radiant Water Shot IV', (SELECT id FROM public.weapon_types WHERE slug = 'bow'), (SELECT id FROM public.elements WHERE slug = 'water'), 261, NULL, 'IV', '{}'::jsonb),
  ('radiant-lightning-punisher-iv', 'Radiant Lightning Punisher IV', (SELECT id FROM public.weapon_types WHERE slug = 'gs'), (SELECT id FROM public.elements WHERE slug = 'thunder'), 269, NULL, 'IV', '{}'::jsonb),
  ('blood-drinker-chainblade-iv', 'Blood-drinker Chainblade IV', (SELECT id FROM public.weapon_types WHERE slug = 'db'), (SELECT id FROM public.elements WHERE slug = 'fire'), 249, 4.8, 'IV', '{}'::jsonb),
  ('dragonbone-cleaver-iv', 'Dragonbone Cleaver IV', (SELECT id FROM public.weapon_types WHERE slug = 'gs'), (SELECT id FROM public.elements WHERE slug = 'dragon'), 255, NULL, 'IV', '{}'::jsonb),
  ('diablos-sledge-iv', 'Diablos Sledge IV', (SELECT id FROM public.weapon_types WHERE slug = 'hammer'), (SELECT id FROM public.elements WHERE slug = 'ice'), 272, -7.2, 'IV', '{}'::jsonb),
  ('radiant-water-spike-iv', 'Radiant Water Spike IV', (SELECT id FROM public.weapon_types WHERE slug = 'lance'), (SELECT id FROM public.elements WHERE slug = 'water'), 269, NULL, 'IV', '{}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, weapon_type_id = EXCLUDED.weapon_type_id,
  element_id = coalesce(EXCLUDED.element_id, public.weapons.element_id),
  element_value = coalesce(EXCLUDED.element_value, public.weapons.element_value),
  affinity = coalesce(EXCLUDED.affinity, public.weapons.affinity),
  rank = EXCLUDED.rank, attributes = public.weapons.attributes || EXCLUDED.attributes;

-- Giáp
INSERT INTO public.armor_pieces (slug, name, slot_id, set_name, rank) VALUES
  ('radiant-rath-heart-helm-vi', 'Radiant Rath Heart Helm VI', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Rath Heart', 'VI'),
  ('radiant-rath-heart-mail-vi', 'Radiant Rath Heart Mail VI', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Radiant Rath Heart', 'VI'),
  ('rath-heart-braces-vi', 'Rath Heart Braces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Rath Heart', 'VI'),
  ('rath-heart-coil-vi', 'Rath Heart Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Rath Heart', 'VI'),
  ('radiant-rath-heart-greaves-vi', 'Radiant Rath Heart Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Rath Heart', 'VI'),
  ('radiant-rathalos-vambraces-vi', 'Radiant Rathalos Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Rathalos', 'VI'),
  ('anja-coil-vi', 'Anja Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Anja', 'VI'),
  ('radiant-rathalos-greaves-vi', 'Radiant Rathalos Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Rathalos', 'VI'),
  ('kadachi-helm-vi', 'Kadachi Helm VI', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Kadachi', 'VI'),
  ('hunters-mail-vi', 'Hunter''s Mail VI', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Hunter''s', 'VI'),
  ('girros-vambraces-vi', 'Girros Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Girros', 'VI'),
  ('hunters-coil-vi', 'Hunter''s Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Hunter''s', 'VI'),
  ('ingot-greaves-vi', 'Ingot Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Ingot', 'VI'),
  ('radiant-jyura-vambraces-vi', 'Radiant Jyura Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Jyura', 'VI'),
  ('tzitzi-coil-vi', 'Tzitzi Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Tzitzi', 'VI'),
  ('radiant-tzitzi-greaves-vi', 'Radiant Tzitzi Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Tzitzi', 'VI'),
  ('radiant-legiana-helm-vi', 'Radiant Legiana Helm VI', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Legiana', 'VI'),
  ('legiana-vambraces-vi', 'Legiana Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Legiana', 'VI'),
  ('high-metal-greaves-vi', 'High Metal Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'High Metal', 'VI'),
  ('hornetaur-vambraces-vi', 'Hornetaur Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Hornetaur', 'VI'),
  ('diablos-nero-coil-vi', 'Diablos Nero Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Diablos Nero', 'VI'),
  ('bone-greaves-vi', 'Bone Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Bone', 'VI'),
  ('radiant-lumu-vambraces-vi', 'Radiant Lumu Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Lumu', 'VI'),
  ('pukei-coil-vi', 'Pukei Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Pukei', 'VI'),
  ('radiant-legiana-greaves-vi', 'Radiant Legiana Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Legiana', 'VI'),
  ('rathian-vambraces-vi', 'Rathian Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Rathian', 'VI'),
  ('radiant-diablos-coil-vi', 'Radiant Diablos Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Diablos', 'VI'),
  ('radiant-rathian-greaves-vi', 'Radiant Rathian Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Rathian', 'VI'),
  ('baan-vambraces-vi', 'Baan Vambraces VI', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Baan', 'VI'),
  ('radiant-rathalos-coil-vi', 'Radiant Rathalos Coil VI', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Rathalos', 'VI'),
  ('radiant-anja-greaves-vi', 'Radiant Anja Greaves VI', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Anja', 'VI'),
  ('radiant-kadachi-helm-iv', 'Radiant Kadachi Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Kadachi', 'IV'),
  ('radiant-rathian-mail-iv', 'Radiant Rathian Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Radiant Rathian', 'IV'),
  ('jagras-vambraces-iv', 'Jagras Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Jagras', 'IV'),
  ('radiant-kulu-coil-iv', 'Radiant Kulu Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Kulu', 'IV'),
  ('radiant-kadachi-greaves-iv', 'Radiant Kadachi Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Kadachi', 'IV'),
  ('rath-heart-helm-iv', 'Rath Heart Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Rath Heart', 'IV'),
  ('rathalos-mail-iv', 'Rathalos Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Rathalos', 'IV'),
  ('anja-coil-iv', 'Anja Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Anja', 'IV'),
  ('rath-heart-greaves-iv', 'Rath Heart Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Rath Heart', 'IV'),
  ('radiant-kulu-headpiece-iv', 'Radiant Kulu Headpiece IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Kulu', 'IV'),
  ('odogaron-mail-iv', 'Odogaron Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Odogaron', 'IV'),
  ('radiant-girros-vambraces-iv', 'Radiant Girros Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Girros', 'IV'),
  ('kulu-coil-iv', 'Kulu Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Kulu', 'IV'),
  ('radiant-kulu-greaves-iv', 'Radiant Kulu Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Kulu', 'IV'),
  ('diablos-mail-iv', 'Diablos Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Diablos', 'IV'),
  ('hornetaur-vambraces-iv', 'Hornetaur Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Hornetaur', 'IV'),
  ('radiant-odogaron-coil-iv', 'Radiant Odogaron Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Odogaron', 'IV'),
  ('bone-greaves-iv', 'Bone Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Bone', 'IV'),
  ('radiant-girros-mask-iv', 'Radiant Girros Mask IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Girros', 'IV'),
  ('hunters-mail-iv', 'Hunter''s Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Hunter''s', 'IV'),
  ('hunters-coil-iv', 'Hunter''s Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Hunter''s', 'IV'),
  ('jyura-helm-iv', 'Jyura Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Jyura', 'IV'),
  ('tzitzi-mail-iv', 'Tzitzi Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Tzitzi', 'IV'),
  ('king-beetle-brachia-iv', 'King Beetle Brachia IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'King Beetle', 'IV'),
  ('tzitzi-coil-iv', 'Tzitzi Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Tzitzi', 'IV'),
  ('legiana-greaves-iv', 'Legiana Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Legiana', 'IV'),
  ('radiant-pukei-hood-iv', 'Radiant Pukei Hood IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Pukei', 'IV'),
  ('radiant-pukei-mail-iv', 'Radiant Pukei Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Radiant Pukei', 'IV'),
  ('radiant-lumu-vambraces-iv', 'Radiant Lumu Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Lumu', 'IV'),
  ('pukei-coil-iv', 'Pukei Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Pukei', 'IV'),
  ('radiant-pukei-greaves-iv', 'Radiant Pukei Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Pukei', 'IV'),
  ('pukei-hood-iv', 'Pukei Hood IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Pukei', 'IV'),
  ('radiant-girros-mail-iv', 'Radiant Girros Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Radiant Girros', 'IV'),
  ('girros-vambraces-iv', 'Girros Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Girros', 'IV'),
  ('radiant-girros-coil-iv', 'Radiant Girros Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Girros', 'IV'),
  ('alloy-helm-iv', 'Alloy Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Alloy', 'IV'),
  ('lumu-mail-iv', 'Lumu Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Lumu', 'IV'),
  ('ingot-vambraces-iv', 'Ingot Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Ingot', 'IV'),
  ('diablos-coil-iv', 'Diablos Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Diablos', 'IV'),
  ('radiant-barroth-greaves-iv', 'Radiant Barroth Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Radiant Barroth', 'IV'),
  ('radiant-diablos-helm-v', 'Radiant Diablos Helm V', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Radiant Diablos', 'V'),
  ('radiant-jyura-vambraces-iv', 'Radiant Jyura Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Jyura', 'IV'),
  ('radiant-anja-vambraces-iv', 'Radiant Anja Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Radiant Anja', 'IV'),
  ('rathalos-coil-iv', 'Rathalos Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Rathalos', 'IV'),
  ('lumu-greaves-iv', 'Lumu Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Lumu', 'IV'),
  ('anja-helm-iv', 'Anja Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Anja', 'IV'),
  ('baan-helm-iv', 'Baan Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Baan', 'IV'),
  ('anja-mail-iv', 'Anja Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Anja', 'IV'),
  ('baan-vambraces-iv', 'Baan Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Baan', 'IV'),
  ('rathalos-greaves-iv', 'Rathalos Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Rathalos', 'IV'),
  ('rathian-helm-iv', 'Rathian Helm IV', (SELECT id FROM public.armor_slots WHERE slug = 'head'), 'Rathian', 'IV'),
  ('diablos-vambraces-iv', 'Diablos Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Diablos', 'IV'),
  ('radiant-jagras-coil-iv', 'Radiant Jagras Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Jagras', 'IV'),
  ('diablos-greaves-iv', 'Diablos Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Diablos', 'IV'),
  ('baan-mail-iv', 'Baan Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Baan', 'IV'),
  ('radiant-anja-coil-iv', 'Radiant Anja Coil IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Radiant Anja', 'IV'),
  ('chainmail-trousers-iv', 'Chainmail Trousers IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'Chainmail', 'IV'),
  ('high-metal-mail-iv', 'High Metal Mail IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'High Metal', 'IV'),
  ('chainmail-belt-iv', 'Chainmail Belt IV', (SELECT id FROM public.armor_slots WHERE slug = 'waist'), 'Chainmail', 'IV'),
  ('high-metal-greaves-iv', 'High Metal Greaves IV', (SELECT id FROM public.armor_slots WHERE slug = 'legs'), 'High Metal', 'IV'),
  ('ruger-aidal-guard-iv', 'Ruger Aidal Guard IV', (SELECT id FROM public.armor_slots WHERE slug = 'chest'), 'Ruger Aidal', 'IV'),
  ('vespoid-vambraces-iv', 'Vespoid Vambraces IV', (SELECT id FROM public.armor_slots WHERE slug = 'arms'), 'Vespoid', 'IV')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, slot_id = EXCLUDED.slot_id,
  set_name = EXCLUDED.set_name, rank = EXCLUDED.rank;

-- Visage
INSERT INTO public.visages (slug, name, slot_id, season, note) VALUES
  ('kushala-daora', 'Kushala Daora', (SELECT id FROM public.visage_slots WHERE slug = 'core'), 'S0', NULL),
  ('kushala-daoras-tempest', 'Kushala Daora''s Tempest', (SELECT id FROM public.visage_slots WHERE slug = 'core'), 'S0', '{"vi":"Liên quan Kushala Daora – cần xác minh ô và hiệu ứng."}'::jsonb),
  ('ink-of-flames', 'Ink of Flames', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL),
  ('ink-of-water', 'Ink of Water', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL),
  ('ink-of-thunder', 'Ink of Thunder', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL),
  ('ink-of-frost', 'Ink of Frost', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL),
  ('ink-of-dragon', 'Ink of Dragon', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL),
  ('ink-of-might', 'Ink of Might', (SELECT id FROM public.visage_slots WHERE slug = 'set4'), 'S0', NULL)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, slot_id = EXCLUDED.slot_id, note = EXCLUDED.note;

-- Buddy
INSERT INTO public.buddies (slug, name, tier_id, effect, attributes) VALUES
  ('kojiro', 'Kojiro', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"đòn Rupture +40% Lửa 10 giây."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('aryo', 'Aryo', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"rút vũ khí cộng dồn tới +24% Lửa."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('devu', 'Devu', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"damage combo +20% Rồng."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('daisho', 'Daisho', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"Parry/Ferocity +28% Rồng."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('elwin', 'Elwin', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"bắn Bow tụ lực tối đa +20% Băng."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('hoppy', 'Hoppy', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"đang bay trên không +28% Nước."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('pipa', 'Pipa', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"đòn xuyên +32% Sấm."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('pheasant', 'Pheasant', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"Parry +20% Sấm."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('nailu', 'Nailu', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"tạo khiên cho đồng đội +40% Rồng."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('ravinge', 'Ravinge', (SELECT id FROM public.tiers WHERE slug = 'A'), '{"vi":"+3% damage hệ cho cả team – Buddy Support SR tốt nhất."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('barim', 'Barim', (SELECT id FROM public.tiers WHERE slug = 'A'), '{"vi":"+10% thời gian suppress – hợp Disruptor."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('falee-hendsom', 'Falee Hendsom', (SELECT id FROM public.tiers WHERE slug = 'A'), '{"vi":"+8% phá bộ phận vs quái bị suppress."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb),
  ('ro', 'Ro', (SELECT id FROM public.tiers WHERE slug = 'S'), '{"vi":"damage tụ lực +20% Băng."}'::jsonb, '{"source":"grindnstrat-buddy-tier-list"}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, tier_id = EXCLUDED.tier_id,
  effect = coalesce(EXCLUDED.effect, public.buddies.effect);

-- Nhân vật
INSERT INTO public.characters (slug, name, rarity_id, element_id, class_id, weapon_type_id, is_protagonist,
  class_note, summary, insight_note, equip_note, release_patch_id, sort, attributes) VALUES
  ('fa', 'Fated Adventurer', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'all'), (SELECT id FROM public.adv_classes WHERE slug = 'all'), NULL, true, NULL, '{"vi":"Nhân vật chính, dùng được mọi vũ khí và mọi hệ. Cầm Heavy Bowgun là SS; đổi hệ vũ khí theo điểm yếu của quái. Mọi Insight mở miễn phí, nên nuôi sớm."}'::jsonb, NULL, '{"vi":"Vũ khí hệ khác: Bow – Radiant Kadachi Strikebow VI (Sấm), Radiant Water Shot VI (Nước), Radiant Snowfletcher VI (Băng), Rosen Arrow VI (Rồng). Long Sword – Radiant Wyvern Blade \"Blood\" VI (Lửa), Radiant Dazzling Flash VI (Sấm), Radiant Dipterus VI (Nước), Blacksteel Long Sword VI (Rồng). Great Sword – Radiant Lightning Punisher VI (Sấm). Vũ khí Apex của HBG: Scintillant Bayard (giới hạn, mạnh trong season)."}'::jsonb, NULL, 10, '{"buddy_note":{"vi":"Chọn theo hệ đang đánh (xem Buddy của main cùng hệ)."}}'::jsonb),
  ('midori', 'Midori', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'fire'), (SELECT id FROM public.adv_classes WHERE slug = 'assault'), (SELECT id FROM public.weapon_types WHERE slug = 'ls'), false, NULL, '{"vi":"Main DPS lửa tốt nhất. Mạnh cả công lẫn thủ; né trong lúc dùng đòn đặc biệt sẽ nạp Spirit Gauge. Hợp quái yếu lửa như Ruger Aidal."}'::jsonb, NULL, NULL, NULL, 20, '{}'::jsonb),
  ('keres', 'Keres', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'dragon'), (SELECT id FROM public.adv_classes WHERE slug = 'disruptor'), (SELECT id FROM public.weapon_types WHERE slug = 'db'), false, NULL, '{"vi":"DPS kiêm debuff hệ rồng. Ulti và Core Passive tăng sát thương rồng của cả team; mạnh vs hầu hết Elder Dragon. Tăng sức mạnh rất nhiều khi có dupe."}'::jsonb, NULL, NULL, NULL, 30, '{}'::jsonb),
  ('freya', 'Freya', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'fire'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'gs'), false, '{"vi":"beta: Disruptor"}'::jsonb, '{"vi":"Ra mắt 27/11 (v1.0.9). Main hoặc support tấn công: Ulti luôn quật ngã quái, Squadmate Skill làm quái nhận thêm 15% sát thương từ mọi hệ. Rất giá trị ở slot phụ."}'::jsonb, NULL, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), 40, '{}'::jsonb),
  ('stylia', 'Stylia', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'ice'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'bow'), false, NULL, '{"vi":"Ra mắt 27/11 (v1.0.9). Buffer mạnh nhất cho mọi hệ: Ulti tăng mạnh sát thương mọi hệ cho đồng đội, Squadmate Skill tăng sát thương chí mạng hệ. Để slot phụ là tốt nhất."}'::jsonb, NULL, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), 50, '{}'::jsonb),
  ('pepper', 'Pepper', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'water'), (SELECT id FROM public.adv_classes WHERE slug = 'disruptor'), (SELECT id FROM public.weapon_types WHERE slug = 'hbg'), false, NULL, '{"vi":"Main nước kiêm support. Ulti và passive mạnh, bay trên không lâu giữ damage đều, Ulti bắn đạn gây tê liệt lâu. Burst đầu trận khiêm tốn."}'::jsonb, NULL, NULL, NULL, 60, '{}'::jsonb),
  ('luka', 'Luka', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'thunder'), (SELECT id FROM public.adv_classes WHERE slug = 'assault'), (SELECT id FROM public.weapon_types WHERE slug = 'bow'), false, NULL, '{"vi":"Main DPS sấm tầm xa. Mũi tên xuyên gây damage cao, nhất là với quái lớn; burst đầu trận rất cao. Step giúp né dễ."}'::jsonb, NULL, NULL, NULL, 70, '{}'::jsonb),
  ('arkaya', 'Arkaya', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'dragon'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'lance'), false, NULL, '{"vi":"Support phòng thủ: Ulti cho khiên + buff Affinity, Squadmate Skill cho khiên và nạp Ulti. Vẫn gây damage rồng tốt. Chưa có dupe thì Madelyn tốt hơn – đừng đầu tư sớm."}'::jsonb, NULL, NULL, NULL, 80, '{}'::jsonb),
  ('haze', 'Haze', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'thunder'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'db'), false, NULL, '{"vi":"Buffer toàn năng: tăng Affinity và Elemental Crit Damage cho mọi hệ. Không cần gacha – mua ở Guild Shop: 30 phiếu × 800 = 24.000 Guild Emblem."}'::jsonb, NULL, NULL, NULL, 90, '{}'::jsonb),
  ('madelyn', 'Madelyn', (SELECT id FROM public.rarities WHERE slug = 'SR'), (SELECT id FROM public.elements WHERE slug = 'water'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'bow'), false, NULL, '{"vi":"SR đáng nuôi nhất: Ulti hồi máu cả team + tăng damage, Squadmate Skill tăng mạnh damage nước của đồng đội. Damage khá, dễ điều khiển, là SR tầm xa duy nhất."}'::jsonb, NULL, NULL, NULL, 100, '{}'::jsonb),
  ('luxheart', 'Luxheart', (SELECT id FROM public.rarities WHERE slug = 'SR'), (SELECT id FROM public.elements WHERE slug = 'thunder'), (SELECT id FROM public.adv_classes WHERE slug = 'disruptor'), (SELECT id FROM public.weapon_types WHERE slug = 'gs'), false, NULL, '{"vi":"Khoá quái: Ulti chớp sáng làm quái choáng rất lâu, có thể cộng tới 3 lần. Core Passive tăng damage lên quái bị choáng. SR sấm duy nhất."}'::jsonb, '{"vi":"Dazzling Display: tăng damage lên quái bị choáng."}'::jsonb, NULL, NULL, 110, '{}'::jsonb),
  ('raya', 'Raya', (SELECT id FROM public.rarities WHERE slug = 'SR'), (SELECT id FROM public.elements WHERE slug = 'fire'), (SELECT id FROM public.adv_classes WHERE slug = 'disruptor'), (SELECT id FROM public.weapon_types WHERE slug = 'db'), false, NULL, '{"vi":"Ulti đặt bẫy hố trói quái hoàn toàn. Dễ chơi, damage lửa ổn. Bẫy hố vô tác dụng với Elder Dragon, và lúc quái bị bẫy thì một số bộ phận (đuôi) không đánh được."}'::jsonb, NULL, NULL, NULL, 120, '{}'::jsonb),
  ('pyro', 'Pyro', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'dragon'), (SELECT id FROM public.adv_classes WHERE slug = 'assault'), (SELECT id FROM public.weapon_types WHERE slug = 'gs'), false, NULL, '{"vi":"Assault chắc chắn: đòn có Super Armor, dễ ép đòn. Đánh trên không gây damage rồng nhưng tốn máu, đổi lại nạp thanh tụ lực nhanh hơn. Ulti đơn giản."}'::jsonb, NULL, NULL, NULL, 130, '{}'::jsonb),
  ('ryunosuke', 'Ryunosuke', (SELECT id FROM public.rarities WHERE slug = 'SR'), (SELECT id FROM public.elements WHERE slug = 'fire'), (SELECT id FROM public.adv_classes WHERE slug = 'support'), (SELECT id FROM public.weapon_types WHERE slug = 'ls'), false, NULL, '{"vi":"Support lửa gần như bắt buộc nếu có Midori: Ulti tăng damage lửa + miễn hiệu ứng xấu, Squadmate chữa trạng thái và hồi máu."}'::jsonb, NULL, NULL, NULL, 140, '{}'::jsonb),
  ('rhodes', 'Rhodes', (SELECT id FROM public.rarities WHERE slug = 'SSR'), (SELECT id FROM public.elements WHERE slug = 'ice'), (SELECT id FROM public.adv_classes WHERE slug = 'assault'), (SELECT id FROM public.weapon_types WHERE slug = 'hammer'), false, NULL, '{"vi":"DPS băng hiếm hoi. Tiêu Core Energy để gây damage lớn, đổi Steam Energy thành Core Energy. Muốn damage cao phải làm đúng nhiều bước liên tục."}'::jsonb, NULL, NULL, NULL, 150, '{}'::jsonb),
  ('ouyang', 'Ouyang Varen', (SELECT id FROM public.rarities WHERE slug = 'SR'), (SELECT id FROM public.elements WHERE slug = 'water'), (SELECT id FROM public.adv_classes WHERE slug = 'assault'), (SELECT id FROM public.weapon_types WHERE slug = 'lance'), false, NULL, '{"vi":"Lance an toàn: Perfect Guard và phản đòn, tích Sharpness để tăng damage. Ulti dựng khiên bảo vệ đồng đội rồi gây damage + làm quái loạng choạng."}'::jsonb, NULL, NULL, NULL, 160, '{}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, rarity_id = EXCLUDED.rarity_id, element_id = EXCLUDED.element_id,
  class_id = EXCLUDED.class_id, weapon_type_id = EXCLUDED.weapon_type_id, is_protagonist = EXCLUDED.is_protagonist,
  class_note = EXCLUDED.class_note, summary = EXCLUDED.summary, insight_note = EXCLUDED.insight_note,
  equip_note = EXCLUDED.equip_note, release_patch_id = EXCLUDED.release_patch_id, sort = EXCLUDED.sort,
  attributes = public.characters.attributes || EXCLUDED.attributes;

-- Xoá bản ghi gắn patch 1.0.9 cũ của seed để chạy lại được
DELETE FROM public.character_tiers WHERE valid_from_patch = (SELECT id FROM public.game_patches WHERE version = '1.0.9') AND character_id IN (SELECT id FROM public.characters WHERE slug IN ('fa', 'midori', 'keres', 'freya', 'stylia', 'pepper', 'luka', 'arkaya', 'haze', 'madelyn', 'luxheart', 'raya', 'pyro', 'ryunosuke', 'rhodes', 'ouyang'));
DELETE FROM public.kit_entries WHERE valid_from_patch = (SELECT id FROM public.game_patches WHERE version = '1.0.9') AND character_id IN (SELECT id FROM public.characters WHERE slug IN ('fa', 'midori', 'keres', 'freya', 'stylia', 'pepper', 'luka', 'arkaya', 'haze', 'madelyn', 'luxheart', 'raya', 'pyro', 'ryunosuke', 'rhodes', 'ouyang'));
DELETE FROM public.builds WHERE valid_from_patch = (SELECT id FROM public.game_patches WHERE version = '1.0.9') AND character_id IN (SELECT id FROM public.characters WHERE slug IN ('fa', 'midori', 'keres', 'freya', 'stylia', 'pepper', 'luka', 'arkaya', 'haze', 'madelyn', 'luxheart', 'raya', 'pyro', 'ryunosuke', 'rhodes', 'ouyang'));
DELETE FROM public.character_buddies WHERE character_id IN (SELECT id FROM public.characters WHERE slug IN ('fa', 'midori', 'keres', 'freya', 'stylia', 'pepper', 'luka', 'arkaya', 'haze', 'madelyn', 'luxheart', 'raya', 'pyro', 'ryunosuke', 'rhodes', 'ouyang'));
DELETE FROM public.teams WHERE valid_from_patch = (SELECT id FROM public.game_patches WHERE version = '1.0.9') AND slug IN ('lua-manh-nhat', 'nuoc', 'sam', 'bang', 'rong', 'lua-chua-co-freya-stylia', 'sam-chua-co-freya-stylia', 'rong-chua-co-freya-stylia', 'lua-gia-re', 'f2p-lua', 'f2p-nuoc-da-dung');

-- Tier (gắn patch)
INSERT INTO public.character_tiers (character_id, tier_id, source_id, valid_from_patch) VALUES
  ((SELECT id FROM public.characters WHERE slug = 'fa'), (SELECT id FROM public.tiers WHERE slug = 'SS'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'midori'), (SELECT id FROM public.tiers WHERE slug = 'SS'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), (SELECT id FROM public.tiers WHERE slug = 'SS'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), (SELECT id FROM public.tiers WHERE slug = 'SS'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'stylia'), (SELECT id FROM public.tiers WHERE slug = 'SS'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pepper'), (SELECT id FROM public.tiers WHERE slug = 'S'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luka'), (SELECT id FROM public.tiers WHERE slug = 'S'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'arkaya'), (SELECT id FROM public.tiers WHERE slug = 'S'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), (SELECT id FROM public.tiers WHERE slug = 'S'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), (SELECT id FROM public.tiers WHERE slug = 'A'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luxheart'), (SELECT id FROM public.tiers WHERE slug = 'A'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), (SELECT id FROM public.tiers WHERE slug = 'B'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pyro'), (SELECT id FROM public.tiers WHERE slug = 'B'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), (SELECT id FROM public.tiers WHERE slug = 'B'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'rhodes'), (SELECT id FROM public.tiers WHERE slug = 'B'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ouyang'), (SELECT id FROM public.tiers WHERE slug = 'C'), (SELECT id FROM public.sources WHERE slug = 'gamewith-tier-list'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'));

-- Kit
INSERT INTO public.kit_entries (character_id, ord, kind, title, body, valid_from_patch) VALUES
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 0, 'note', '{"vi":"Heavy Bowgun (SS)"}'::jsonb, '{"vi":"Dùng mọi loại đạn, đòn đặc biệt burst mạnh, có auto-guard dễ cho người mới."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 1, 'note', '{"vi":"Bow (A)"}'::jsonb, '{"vi":"Slide Shot cơ động, bắn điểm yếu an toàn từ xa."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 2, 'note', '{"vi":"Dual Blades (A)"}'::jsonb, '{"vi":"Demon Mode combo nhiều hit, khó bám sát quái."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 3, 'note', '{"vi":"Hammer (A)"}'::jsonb, '{"vi":"Stun + làm quái kiệt sức; Insight Strike Frenzy tăng burst."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 4, 'note', '{"vi":"Charge Blade (A)"}'::jsonb, '{"vi":"Sword Mode không sơ hở, Power Axe Mode gây damage diện rộng."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 5, 'note', '{"vi":"Great Sword (B)"}'::jsonb, '{"vi":"Chuỗi vào True Charged Slash (có Super Armor); Perfect Guard tăng burst."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 6, 'note', '{"vi":"Long Sword (B)"}'::jsonb, '{"vi":"Spirit Helm Breaker – Sever damage cao, phản đòn mạnh, hợp solo."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'fa'), 7, 'note', '{"vi":"Lance (B)"}'::jsonb, '{"vi":"Đỡ đòn và phản đòn tốt, Power Guard chặn đòn mạnh."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'midori'), 0, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Tích lực rồi xả bằng combo bùng nổ; né và phản đòn là nguồn damage chính."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'midori'), 1, 'note', '{"vi":"Spirit Gauge"}'::jsonb, '{"vi":"Né thành công khi đang dùng đòn đặc biệt sẽ tăng Spirit Gauge."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'midori'), 2, 'note', '{"vi":"Lưu ý team"}'::jsonb, '{"vi":"Suppress (khoá quái) lúc sai thời điểm làm Midori khó phản đòn."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), 0, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Đòn lao xoay bám dính vào quái; bay lượn trên không."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), 1, 'note', '{"vi":"Debuff"}'::jsonb, '{"vi":"Gắn debuff rồng lên bộ phận quái, buff đồng đội hệ rồng."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), 2, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Là đòn suppress (khoá quái)."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), 0, 'note', '{"vi":"Inner Flame"}'::jsonb, '{"vi":"Tích Inner Flame rồi xả Flame Dance và Dragonbreaker Slash, damage rất cao."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), 1, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Luôn topple (quật ngã) quái."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), 2, 'squadmate', '{"vi":"Squadmate Skill"}'::jsonb, '{"vi":"Quái nhận +15% sát thương mọi hệ; kích khi né thành công."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), 3, 'note', '{"vi":"Điểm yếu"}'::jsonb, '{"vi":"Đánh cận chiến, không có Super Armor nên khó chơi khi tự điều khiển."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'stylia'), 0, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Tăng mạnh sát thương mọi hệ cho đồng đội. Bật ngay trước đòn đặc biệt của main."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'stylia'), 1, 'squadmate', '{"vi":"Squadmate Skill"}'::jsonb, '{"vi":"Tăng Elemental Critical Damage."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'stylia'), 2, 'note', '{"vi":"Vị trí"}'::jsonb, '{"vi":"Phát huy tốt nhất khi AI điều khiển ở slot phụ."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pepper'), 0, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Lao vào quái sẽ bật lên trời để bắn liên tục trên không."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pepper'), 1, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Bắn đạn gây tê liệt (suppress) trong thời gian dài."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luka'), 0, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Cơ động, đổi vị trí mà không mất nhịp; mũi tên xuyên nên chú ý góc bắn."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luka'), 1, 'note', '{"vi":"Burst"}'::jsonb, '{"vi":"Burst mở màn rất cao."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'arkaya'), 0, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Khiên + buff Affinity cho team."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'arkaya'), 1, 'squadmate', '{"vi":"Squadmate Skill"}'::jsonb, '{"vi":"Thêm khiên và nạp Ultimate."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'arkaya'), 2, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Moveset phòng thủ, Perfect Guard rồi phản đòn."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 0, 'passive', '{"vi":"Core Passive – Serpent''s Shadow"}'::jsonb, '{"vi":"Mỗi combo +1 stack, tối đa 5 (+3%/stack, tối đa +15% damage). Bị trúng đòn mất hết stack."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 1, 'skill1', '{"vi":"Skill 1 – Demon Mode"}'::jsonb, '{"vi":"Tăng tấn công và tốc độ, mỗi hit nạp thanh Demon; đầy thì vào Archdemon Mode."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 2, 'skill2', '{"vi":"Skill 2 – Circling Chain Slash"}'::jsonb, '{"vi":"Lao chéo + chém xoay; ở Archdemon thành Falling Leaf Slash."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 3, 'skill3', '{"vi":"Skill 3 – Waning Moon Slash"}'::jsonb, '{"vi":"Ở Archdemon thành Crimson Fang Slash: tiêu thanh, kết thúc bằng finisher; trong lúc đó né thành Deflection."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 4, 'squadmate', '{"vi":"Squadmate – Waning Moon Charge"}'::jsonb, '{"vi":"Khi Burst Skill của main trúng: team +7 năng lượng Ulti, main +11 nữa, +15% Affinity 15 giây. Hồi 50 giây."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 5, 'ultimate', '{"vi":"Ultimate – Scarlet Mark"}'::jsonb, '{"vi":"+6% Elemental Crit Damage trong vùng, đánh dấu 12 giây; đủ 12 hit thì nổ cho team +25% Elemental Crit Damage ít nhất 8 giây."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), 6, 'note', '{"vi":"Rotation"}'::jsonb, '{"vi":"Demon Mode → Waning Moon → Circling Chain Slash ×3 → Waning Moon (vào Archdemon) → Crimson Fang Slash liên tục tới hết thanh. Đừng ở lâu trong Demon Mode."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 0, 'note', '{"vi":"Spore"}'::jsonb, '{"vi":"Gắn stack bào tử lên quái rồi kích nổ gây damage phá."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 1, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Hồi máu toàn đội + tăng sát thương."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 2, 'squadmate', '{"vi":"Squadmate Skill"}'::jsonb, '{"vi":"Tăng mạnh damage nước của đồng đội; kích khi gây damage trên không."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 3, 'note', '{"vi":"Lưu ý"}'::jsonb, '{"vi":"Hồi máu tức thời ban đầu yếu, cần nâng cấp."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luxheart'), 0, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Flash làm quái choáng lâu; tích được tối đa 3 lần."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luxheart'), 1, 'passive', '{"vi":"Core Passive"}'::jsonb, '{"vi":"Khi bật chuyên hệ sấm, tăng damage lên quái đang choáng."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'luxheart'), 2, 'note', '{"vi":"Heat"}'::jsonb, '{"vi":"Tích stack nhiệt từ đòn tấn công và phòng thủ. Chậm nhưng mạnh, ít sơ hở."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), 0, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Pitfall Trap trói quái."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), 1, 'note', '{"vi":"Demon Mode"}'::jsonb, '{"vi":"Damage lửa liên tục cao."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), 2, 'skill2', '{"vi":"Skill 2"}'::jsonb, '{"vi":"Né rồi nối vào đòn phản mạnh."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pyro'), 0, 'note', '{"vi":"Lối chơi"}'::jsonb, '{"vi":"Đòn không bị ngắt; biến đòn của quái thành lợi thế."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'pyro'), 1, 'note', '{"vi":"Đổi máu lấy lực"}'::jsonb, '{"vi":"Mất máu giúp tụ lực nhanh hơn."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), 0, 'note', '{"vi":"Feast"}'::jsonb, '{"vi":"Tích tối đa 3 buff; đủ cả 3 thì vào trạng thái cường hoá."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), 1, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Buff damage lửa + miễn trạng thái xấu cho đồng đội."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), 2, 'squadmate', '{"vi":"Squadmate Skill"}'::jsonb, '{"vi":"Chữa trạng thái xấu và hồi máu."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'rhodes'), 0, 'note', '{"vi":"Core Energy"}'::jsonb, '{"vi":"Tiêu để ra đòn mạnh; Steam Energy chuyển thành Core Energy."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'rhodes'), 1, 'note', '{"vi":"Phòng thủ"}'::jsonb, '{"vi":"Perfect Evade và phản đòn giảm sơ hở."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'rhodes'), 2, 'note', '{"vi":"Mẹo"}'::jsonb, '{"vi":"Cho cầm vũ khí tê liệt để kéo dài suppress (team Băng)."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ouyang'), 0, 'note', '{"vi":"Sharpness"}'::jsonb, '{"vi":"Tích khi tấn công hoặc phản đòn; đầy thì skill được cường hoá."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ouyang'), 1, 'ultimate', '{"vi":"Ultimate"}'::jsonb, '{"vi":"Dịch chuyển tới main, chặn đòn và ngắt chuỗi tấn công. Bật trước khi đòn quái chạm."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9')),
  ((SELECT id FROM public.characters WHERE slug = 'ouyang'), 2, 'note', '{"vi":"Insight"}'::jsonb, '{"vi":"Xoá trạng thái xấu và tăng hiệu quả phá bộ phận."}'::jsonb, (SELECT id FROM public.game_patches WHERE version = '1.0.9'));

-- Buddy của nhân vật
INSERT INTO public.character_buddies (character_id, buddy_id, note, ord) VALUES
  ((SELECT id FROM public.characters WHERE slug = 'midori'), (SELECT id FROM public.buddies WHERE slug = 'kojiro'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'midori'), (SELECT id FROM public.buddies WHERE slug = 'aryo'), NULL, 1),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), (SELECT id FROM public.buddies WHERE slug = 'devu'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'keres'), (SELECT id FROM public.buddies WHERE slug = 'daisho'), NULL, 1),
  ((SELECT id FROM public.characters WHERE slug = 'freya'), (SELECT id FROM public.buddies WHERE slug = 'aryo'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'stylia'), (SELECT id FROM public.buddies WHERE slug = 'elwin'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'pepper'), (SELECT id FROM public.buddies WHERE slug = 'hoppy'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'luka'), (SELECT id FROM public.buddies WHERE slug = 'pipa'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'luka'), (SELECT id FROM public.buddies WHERE slug = 'pheasant'), NULL, 1),
  ((SELECT id FROM public.characters WHERE slug = 'arkaya'), (SELECT id FROM public.buddies WHERE slug = 'nailu'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'haze'), (SELECT id FROM public.buddies WHERE slug = 'pheasant'), '{"vi":"buddy riêng của Haze"}'::jsonb, 0),
  ((SELECT id FROM public.characters WHERE slug = 'madelyn'), (SELECT id FROM public.buddies WHERE slug = 'ravinge'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'luxheart'), (SELECT id FROM public.buddies WHERE slug = 'barim'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), (SELECT id FROM public.buddies WHERE slug = 'falee-hendsom'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'raya'), (SELECT id FROM public.buddies WHERE slug = 'barim'), NULL, 1),
  ((SELECT id FROM public.characters WHERE slug = 'pyro'), (SELECT id FROM public.buddies WHERE slug = 'daisho'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'pyro'), (SELECT id FROM public.buddies WHERE slug = 'devu'), NULL, 1),
  ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), (SELECT id FROM public.buddies WHERE slug = 'ravinge'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'rhodes'), (SELECT id FROM public.buddies WHERE slug = 'ro'), NULL, 0),
  ((SELECT id FROM public.characters WHERE slug = 'ouyang'), (SELECT id FROM public.buddies WHERE slug = 'barim'), NULL, 0);

-- Build + skill + giáp + visage
-- fa / hbg-all-round
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-all-round', 0, '{"vi":"HBG All-round"}'::jsonb, '{"vi":"Quái thường; đổi hệ súng theo team"}'::jsonb, '{"vi":"Xây quanh Capacity Boost (dễ kích) và Unshaken Resolve. Set Pink Rathian bật Critical Element."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'power-shooter-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('capacity-boost', 7, 0),
    ('unshaken-resolve', 3, 1),
    ('critical-element', 3, 2),
    ('recovery-booster', 2, 3),
    ('grace-under-pressure', 2, 4),
    ('health-boost', 1, 5),
    ('insight', 1, 6),
    ('hunting-instinct', 1, 7)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'rath-heart-braces-vi'),
    ('waist', 'rath-heart-coil-vi'),
    ('legs', 'radiant-rath-heart-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-might', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / hbg-lua-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-lua-vs-radiant', 1, '{"vi":"HBG Lửa vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Lửa"}'::jsonb, '{"vi":"Max Fire Damage Up, cộng Critical Element + Unshaken Resolve. Né vũ khí Affinity âm."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'power-shooter-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('fire-damage-up', 7, 0),
    ('critical-element', 3, 1),
    ('unshaken-resolve', 3, 2),
    ('grace-under-pressure', 2, 3),
    ('health-cycle', 1, 4),
    ('suppression-recovery', 1, 5),
    ('quick-bite', 1, 6),
    ('adversity', 1, 7)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'radiant-rathalos-vambraces-vi'),
    ('waist', 'anja-coil-vi'),
    ('legs', 'radiant-rathalos-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-flames', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / hbg-sam-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-sam-vs-radiant', 2, '{"vi":"HBG Sấm vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Sấm"}'::jsonb, '{"vi":"Max Thunder Damage Up + Ammo Enhancement. Đi cùng Insight Reinforced Rifling."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    (SELECT id FROM public.weapons WHERE slug = 'arma-destroyer-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('thunder-damage-up', 7, 0),
    ('ammo-enhancement', 4, 1),
    ('deterrence', 2, 2),
    ('weakspot-exploit', 2, 3),
    ('unleashed', 1, 4),
    ('fearless', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'kadachi-helm-vi'),
    ('chest', 'hunters-mail-vi'),
    ('arms', 'girros-vambraces-vi'),
    ('waist', 'hunters-coil-vi'),
    ('legs', 'ingot-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-thunder', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / hbg-nuoc-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-nuoc-vs-radiant', 3, '{"vi":"HBG Nước vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Nước"}'::jsonb, '{"vi":"Max Water Damage Up, cộng chí mạng hệ."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-cannon-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('water-damage-up', 7, 0),
    ('unshaken-resolve', 3, 1),
    ('critical-element', 3, 2),
    ('grace-under-pressure', 2, 3),
    ('health-recovery', 1, 4),
    ('relentless-pursuit', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'radiant-jyura-vambraces-vi'),
    ('waist', 'tzitzi-coil-vi'),
    ('legs', 'radiant-tzitzi-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-water', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / hbg-bang-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-bang-vs-radiant', 4, '{"vi":"HBG Băng vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Băng"}'::jsonb, '{"vi":"Max Ice Damage Up + Ammo Enhancement, đi cùng Reinforced Rifling. Chỉ dùng súng Affinity âm khi không có lựa chọn khác."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'ice'),
    (SELECT id FROM public.weapons WHERE slug = 'griffon-blazooka-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('ice-damage-up', 7, 0),
    ('ammo-enhancement', 4, 1),
    ('weakspot-exploit', 3, 2),
    ('blessing', 2, 3),
    ('roar-resistance', 1, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-legiana-helm-vi'),
    ('chest', 'hunters-mail-vi'),
    ('arms', 'legiana-vambraces-vi'),
    ('waist', 'hunters-coil-vi'),
    ('legs', 'high-metal-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-frost', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / hbg-rong-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'hbg-rong-vs-radiant', 5, '{"vi":"HBG Rồng vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Rồng"}'::jsonb, '{"vi":"Max Dragon Damage Up."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'blacksteel-cannon-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"weapon_alt":{"vi":"hoặc Radiant Baan Roar VI"}}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('dragon-damage-up', 7, 0),
    ('critical-element', 3, 1),
    ('unshaken-resolve', 3, 2),
    ('stun-resistance', 2, 3),
    ('grace-under-pressure', 2, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'hornetaur-vambraces-vi'),
    ('waist', 'diablos-nero-coil-vi'),
    ('legs', 'bone-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-dragon', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / bow-quai-thuong
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'bow-quai-thuong', 6, '{"vi":"Bow quái thường"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Max Charged Power Shot, luôn giữ charge. Vs Radiant: đổi sang [Hệ] Damage Up 7."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-rathslinger-v'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('charged-power-shot', 7, 0),
    ('unshaken-resolve', 3, 1),
    ('critical-element', 3, 2),
    ('grace-under-pressure', 2, 3),
    ('blessing', 1, 4),
    ('ballistics', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'radiant-lumu-vambraces-vi'),
    ('waist', 'pukei-coil-vi'),
    ('legs', 'radiant-legiana-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-might', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / long-sword-flash-draw
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'long-sword-flash-draw', 7, '{"vi":"Long Sword Flash Draw"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Damage từ Flash Draw + Unshaken Resolve. Insight Iai Technique: Humility để tra kiếm nhanh hơn."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'ice'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-stealer-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('flash-draw', 7, 0),
    ('unshaken-resolve', 3, 1),
    ('critical-element', 3, 2),
    ('botanical-expert', 2, 3),
    ('grace-under-pressure', 2, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'rathian-vambraces-vi'),
    ('waist', 'radiant-diablos-coil-vi'),
    ('legs', 'radiant-rathian-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-might', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- fa / great-sword-all-round
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'fa'), 'great-sword-all-round', 8, '{"vi":"Great Sword All-round"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Max Charge Enhancement cho đòn tụ lực. Vs Radiant Lửa: Fire Damage Up 7 như build HBG Lửa."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-red-wing-vi'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('charge-enhancement', 7, 0),
    ('unshaken-resolve', 3, 1),
    ('critical-element', 3, 2),
    ('grace-under-pressure', 2, 3),
    ('deterrence', 1, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-rath-heart-helm-vi'),
    ('chest', 'radiant-rath-heart-mail-vi'),
    ('arms', 'baan-vambraces-vi'),
    ('waist', 'radiant-rathalos-coil-vi'),
    ('legs', 'radiant-anja-greaves-vi')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('core', 'kushala-daora', false),
  ('set4', 'ink-of-might', false)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- midori / counter-boost-spirit-bind-blade
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'midori'), 'counter-boost-spirit-bind-blade', 0, '{"vi":"Counter Boost + Spirit Bind Blade"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Max hai skill hợp kit Midori; max cả hai còn cộng thêm chỉ số hệ."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'wyvern-blade-blood-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('counter-boost', 7, 0),
    ('spirit-bind-blade', 4, 1),
    ('deterrence', 2, 2),
    ('recovery-booster', 1, 3),
    ('relentless-pursuit', 1, 4),
    ('insight', 1, 5),
    ('battle-spirit', 1, 6)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-kadachi-helm-iv'),
    ('chest', 'radiant-rathian-mail-iv'),
    ('arms', 'jagras-vambraces-iv'),
    ('waist', 'radiant-kulu-coil-iv'),
    ('legs', 'radiant-kadachi-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- midori / fire-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'midori'), 'fire-vs-radiant', 1, '{"vi":"Fire vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Lửa"}'::jsonb, '{"vi":"Max Fire Damage Up + Spirit Bind Blade. Instinct giúp đòn không bị dội."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'wyvern-blade-blood-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('fire-damage-up', 7, 0),
    ('spirit-bind-blade', 4, 1),
    ('health-cycle', 2, 2),
    ('health-boost', 1, 3),
    ('deterrence', 1, 4),
    ('quick-bite', 1, 5),
    ('instinct', 1, 6)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'rath-heart-helm-iv'),
    ('chest', 'rathalos-mail-iv'),
    ('arms', 'jagras-vambraces-iv'),
    ('waist', 'anja-coil-iv'),
    ('legs', 'rath-heart-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- keres / combo-enhancement-demonic-strength
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'keres'), 'combo-enhancement-demonic-strength', 0, '{"vi":"Combo Enhancement + Demonic Strength"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Max Combo Enhancement + Demonic Strength; Weakspot Exploit tăng Affinity khi đánh điểm yếu."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'blacksteel-twins-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('kulu-ya-kus-skill', NULL, 0),
    ('combo-enhancement', 7, 1),
    ('demonic-strength', 4, 2),
    ('weakspot-exploit', 3, 3),
    ('fire-resistance', 2, 4),
    ('flinching-free', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-kulu-headpiece-iv'),
    ('chest', 'odogaron-mail-iv'),
    ('arms', 'radiant-girros-vambraces-iv'),
    ('waist', 'kulu-coil-iv'),
    ('legs', 'radiant-kulu-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- keres / dragon-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'keres'), 'dragon-vs-radiant', 1, '{"vi":"Dragon vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Rồng"}'::jsonb, '{"vi":"Max Dragon Damage Up, cộng Combo Enhancement cao nhất có thể."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'blacksteel-twins-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('dragon-damage-up', 7, 0),
    ('demonic-strength', 4, 1),
    ('critical-element', 1, 2),
    ('health-cycle', 1, 3),
    ('weakspot-exploit', 1, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-kulu-headpiece-iv'),
    ('chest', 'diablos-mail-iv'),
    ('arms', 'hornetaur-vambraces-iv'),
    ('waist', 'radiant-odogaron-coil-iv'),
    ('legs', 'bone-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- freya / khung-great-sword-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'freya'), 'khung-great-sword-goi-y', 0, '{"vi":"Khung Great Sword (gợi ý)"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Chưa có build chính thức. Dùng khung GS của Pyro/Luxheart: Charge Enhancement cho đòn tụ lực, Wrecker khi làm quái loạng choạng."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    NULL, '{"vi":"Great Sword hệ Lửa tốt nhất bạn có"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('charge-enhancement', 7, 0),
    ('wrecker', 4, 1),
    ('breaker', 1, 2)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- freya / fire-vs-radiant-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'freya'), 'fire-vs-radiant-goi-y', 1, '{"vi":"Fire vs Radiant (gợi ý)"}'::jsonb, '{"vi":"Quái Radiant yếu Lửa"}'::jsonb, '{"vi":"Max Fire Damage Up theo khung chung."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'fire'),
    NULL, '{"vi":"Great Sword hệ Lửa"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('fire-damage-up', 7, 0),
    ('wrecker', 4, 1),
    ('critical-element', 1, 2)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- stylia / khung-bow-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'stylia'), 'khung-bow-goi-y', 0, '{"vi":"Khung Bow (gợi ý)"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Chưa có build chính thức. Dùng khung Bow của Luka/Madelyn."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'ice'),
    NULL, '{"vi":"Bow hệ Băng tốt nhất bạn có"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('charged-power-shot', 7, 0),
    ('bow-skill-boost', 4, 1)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-frost', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- stylia / ice-vs-radiant-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'stylia'), 'ice-vs-radiant-goi-y', 1, '{"vi":"Ice vs Radiant (gợi ý)"}'::jsonb, '{"vi":"Quái Radiant yếu Băng"}'::jsonb, '{"vi":"Max Ice Damage Up theo khung chung."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'ice'),
    NULL, '{"vi":"Bow hệ Băng"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('ice-damage-up', 7, 0),
    ('bow-skill-boost', 4, 1)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-frost', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- pepper / combo-enhancement-ammo-enhancement
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'pepper'), 'combo-enhancement-ammo-enhancement', 0, '{"vi":"Combo Enhancement + Ammo Enhancement"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Combo Enhancement dễ giữ hơn Airborne với Pepper; Weakspot Exploit tăng Affinity đáng kể."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-cannon-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('great-girross-command', NULL, 0),
    ('wilds-mastery', NULL, 1),
    ('combo-enhancement', 7, 2),
    ('ammo-enhancement', 4, 3),
    ('weakspot-exploit', 3, 4),
    ('flinching-free', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-girros-mask-iv'),
    ('chest', 'hunters-mail-iv'),
    ('arms', 'radiant-girros-vambraces-iv'),
    ('waist', 'hunters-coil-iv'),
    ('legs', 'radiant-kulu-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- pepper / water-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'pepper'), 'water-vs-radiant', 1, '{"vi":"Water vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Nước"}'::jsonb, '{"vi":"Max Water Damage Up + Ammo Enhancement."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-cannon-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('water-damage-up', 7, 0),
    ('ammo-enhancement', 4, 1),
    ('blessing', 2, 2),
    ('unleashed', 1, 3),
    ('critical-element', 1, 4),
    ('suppression-recovery', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'jyura-helm-iv'),
    ('chest', 'tzitzi-mail-iv'),
    ('arms', 'king-beetle-brachia-iv'),
    ('waist', 'tzitzi-coil-iv'),
    ('legs', 'legiana-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- luka / charged-power-shot-bow-skill-boost
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'luka'), 'charged-power-shot-bow-skill-boost', 0, '{"vi":"Charged Power Shot + Bow Skill Boost"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Skill damage hợp Luka + skill giúp săn mượt."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-kadachi-strikebow-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('pukei-pukei-territory', NULL, 0),
    ('charged-power-shot', 7, 1),
    ('bow-skill-boost', 4, 2),
    ('flawless', 2, 3),
    ('improviser', 2, 4),
    ('suppression-recovery', 1, 5),
    ('ballistics', 1, 6)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-pukei-hood-iv'),
    ('chest', 'radiant-pukei-mail-iv'),
    ('arms', 'radiant-lumu-vambraces-iv'),
    ('waist', 'pukei-coil-iv'),
    ('legs', 'radiant-pukei-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- luka / thunder-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'luka'), 'thunder-vs-radiant', 1, '{"vi":"Thunder vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Sấm"}'::jsonb, '{"vi":"Max Thunder Damage Up."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-kadachi-strikebow-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('great-girross-command', NULL, 0),
    ('thunder-damage-up', 7, 1),
    ('bow-skill-boost', 4, 2),
    ('unleashed', 1, 3),
    ('deterrence', 1, 4),
    ('ballistics', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'pukei-hood-iv'),
    ('chest', 'radiant-girros-mail-iv'),
    ('arms', 'girros-vambraces-iv'),
    ('waist', 'radiant-girros-coil-iv'),
    ('legs', 'radiant-pukei-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- arkaya / pierce-perfect-guard
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'arkaya'), 'pierce-perfect-guard', 0, '{"vi":"Pierce + Perfect Guard"}'::jsonb, '{"vi":"Quái thường (khi tự điều khiển)"}'::jsonb, '{"vi":"Offensive Defense tăng sức mạnh Perfect Guard, dễ nối đòn; Pierce max tăng chỉ số hệ."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'blacksteel-lance-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('offensive-defense', 6, 0),
    ('pierce', 4, 1),
    ('guard-technique', 2, 2),
    ('weakspot-follow-up', 2, 3),
    ('blessing', 1, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'alloy-helm-iv'),
    ('chest', 'lumu-mail-iv'),
    ('arms', 'ingot-vambraces-iv'),
    ('waist', 'diablos-coil-iv'),
    ('legs', 'radiant-barroth-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- arkaya / dragon-damage
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'arkaya'), 'dragon-damage', 1, '{"vi":"Dragon Damage"}'::jsonb, '{"vi":"Quái yếu Rồng"}'::jsonb, '{"vi":"Max Dragon Damage Up, kèm skill kích khi Perfect Guard."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'blacksteel-lance-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('diabloss-footing', NULL, 0),
    ('dragon-damage-up', 7, 1),
    ('pierce', 4, 2),
    ('guard-technique', 1, 3),
    ('critical-element', 1, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-diablos-helm-v'),
    ('chest', 'diablos-mail-iv'),
    ('arms', 'hornetaur-vambraces-iv'),
    ('waist', 'diablos-coil-iv'),
    ('legs', 'bone-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- haze / khung-dual-blades-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'haze'), 'khung-dual-blades-goi-y', 0, '{"vi":"Khung Dual Blades (gợi ý)"}'::jsonb, '{"vi":"Khi tự điều khiển"}'::jsonb, '{"vi":"Chưa có build chính thức. Dùng khung DB của Keres/Raya; Combo Enhancement hợp Serpent''s Shadow."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    NULL, '{"vi":"Dual Blades hệ Sấm"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('combo-enhancement', 7, 0),
    ('demonic-strength', 4, 1),
    ('weakspot-exploit', 3, 2)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- haze / thunder-vs-radiant-goi-y
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'haze'), 'thunder-vs-radiant-goi-y', 1, '{"vi":"Thunder vs Radiant (gợi ý)"}'::jsonb, '{"vi":"Quái Radiant yếu Sấm"}'::jsonb, '{"vi":"Max Thunder Damage Up theo khung chung."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    NULL, '{"vi":"Dual Blades hệ Sấm"}'::jsonb, true, NULL, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('thunder-damage-up', 7, 0),
    ('demonic-strength', 4, 1)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- madelyn / charged-power-shot-bow-skill-boost
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 'charged-power-shot-bow-skill-boost', 0, '{"vi":"Charged Power Shot + Bow Skill Boost"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Max Charged Power Shot + Bow Skill Boost."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-shot-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('pukei-pukei-territory', NULL, 0),
    ('charged-power-shot', 7, 1),
    ('bow-skill-boost', 4, 2),
    ('flawless', 2, 3),
    ('improviser', 2, 4),
    ('suppression-recovery', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-pukei-hood-iv'),
    ('chest', 'radiant-pukei-mail-iv'),
    ('arms', 'radiant-lumu-vambraces-iv'),
    ('waist', 'pukei-coil-iv'),
    ('legs', 'radiant-pukei-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- madelyn / water-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'madelyn'), 'water-vs-radiant', 1, '{"vi":"Water vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Nước"}'::jsonb, '{"vi":"Max Water Damage Up, kèm Bow Skill Boost và Ballistics."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-shot-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('water-damage-up', 7, 0),
    ('bow-skill-boost', 4, 1),
    ('health-recovery', 1, 2),
    ('blessing', 1, 3),
    ('ballistics', 1, 4),
    ('flawless', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'pukei-hood-iv'),
    ('chest', 'tzitzi-mail-iv'),
    ('arms', 'radiant-jyura-vambraces-iv'),
    ('waist', 'tzitzi-coil-iv'),
    ('legs', 'radiant-pukei-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- luxheart / perfect-guard-wrecker
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'luxheart'), 'perfect-guard-wrecker', 0, '{"vi":"Perfect Guard + Wrecker"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Offensive Defense kích khi Perfect Guard, hợp lối chơi Luxheart; Wrecker chỉ có ở GS."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-lightning-punisher-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('paolumus-presence', NULL, 0),
    ('offensive-defense', 7, 1),
    ('wrecker', 4, 2),
    ('fire-resistance', 2, 3),
    ('breaker', 2, 4),
    ('blessing', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'alloy-helm-iv'),
    ('chest', 'lumu-mail-iv'),
    ('arms', 'radiant-anja-vambraces-iv'),
    ('waist', 'rathalos-coil-iv'),
    ('legs', 'lumu-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- luxheart / thunder-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'luxheart'), 'thunder-vs-radiant', 1, '{"vi":"Thunder vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Sấm"}'::jsonb, '{"vi":"Set Kadachi tăng damage sấm; Charge Enhancement và Immovable Stance từ set Baan tăng damage gốc."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'thunder'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-lightning-punisher-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('thunder-damage-up', NULL, 0),
    ('charge-enhancement', NULL, 1),
    ('immovable-stance', NULL, 2)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'anja-helm-iv'),
    ('chest', 'radiant-girros-mail-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-thunder', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- raya / combo-enhancement-demonic-strength
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'raya'), 'combo-enhancement-demonic-strength', 0, '{"vi":"Combo Enhancement + Demonic Strength"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Giống build Keres; Weakspot Exploit tăng Affinity."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'blood-drinker-chainblade-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('kulu-ya-kus-skill', NULL, 0),
    ('combo-enhancement', 7, 1),
    ('demonic-strength', 4, 2),
    ('weakspot-exploit', 3, 3),
    ('fire-resistance', 2, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-kulu-headpiece-iv'),
    ('chest', 'odogaron-mail-iv'),
    ('arms', 'radiant-girros-vambraces-iv'),
    ('waist', 'kulu-coil-iv'),
    ('legs', 'radiant-kulu-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- raya / fire-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'raya'), 'fire-vs-radiant', 1, '{"vi":"Fire vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Lửa"}'::jsonb, '{"vi":"Max Fire Damage Up, giữ Combo Enhancement + Demonic Strength."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'blood-drinker-chainblade-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('fire-damage-up', 7, 0),
    ('combo-enhancement', NULL, 1),
    ('demonic-strength', NULL, 2)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- pyro / charge-enhancement-wrecker
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'pyro'), 'charge-enhancement-wrecker', 0, '{"vi":"Charge Enhancement + Wrecker"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Cả hai skill max đều cộng chỉ số hệ và tăng damage khi kích."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'dragonbone-cleaver-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('radobaans-bulwark', NULL, 0),
    ('charge-enhancement', 7, 1),
    ('wrecker', 4, 2),
    ('fire-resistance', 3, 3),
    ('weakspot-exploit', 1, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'baan-helm-iv'),
    ('chest', 'anja-mail-iv'),
    ('arms', 'baan-vambraces-iv'),
    ('waist', 'rathalos-coil-iv'),
    ('legs', 'rathalos-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- pyro / dragon-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'pyro'), 'dragon-vs-radiant', 1, '{"vi":"Dragon vs Radiant"}'::jsonb, '{"vi":"Quái yếu Rồng, ưu tiên phá bộ phận"}'::jsonb, '{"vi":"Phá bộ phận quái yếu Rồng."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'dragon'),
    (SELECT id FROM public.weapons WHERE slug = 'dragonbone-cleaver-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('dragon-damage-up', 7, 0),
    ('wrecker', 4, 1),
    ('critical-element', 1, 2),
    ('health-boost', 1, 3),
    ('breaker', 1, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'anja-helm-iv'),
    ('chest', 'diablos-mail-iv'),
    ('arms', 'hornetaur-vambraces-iv'),
    ('waist', 'rathalos-coil-iv'),
    ('legs', 'bone-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-dragon', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- ryunosuke / bento-lover-spirit-bind-blade
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), 'bento-lover-spirit-bind-blade', 0, '{"vi":"Bento Lover + Spirit Bind Blade"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Skill 1 của Ryunosuke kích Bento Lover – cốt lõi lối chơi; cả hai skill luôn bật."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'wyvern-blade-blood-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('diabloss-footing', NULL, 0),
    ('bento-lover', 7, 1),
    ('spirit-bind-blade', 4, 2),
    ('guard-technique', 1, 3),
    ('unleashed', 1, 4),
    ('weakspot-follow-up', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'rathian-helm-iv'),
    ('chest', 'radiant-rathian-mail-iv'),
    ('arms', 'diablos-vambraces-iv'),
    ('waist', 'radiant-jagras-coil-iv'),
    ('legs', 'diablos-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- ryunosuke / fire-damage
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'ryunosuke'), 'fire-damage', 1, '{"vi":"Fire Damage"}'::jsonb, '{"vi":"Quái Radiant yếu Lửa"}'::jsonb, '{"vi":"Vừa gây damage vừa support."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'fire'),
    (SELECT id FROM public.weapons WHERE slug = 'wyvern-blade-blood-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('fire-damage-up', 7, 0),
    ('spirit-bind-blade', 4, 1),
    ('health-cycle', 2, 2),
    ('health-boost', 1, 3),
    ('instinct', 1, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'rath-heart-helm-iv'),
    ('chest', 'rathalos-mail-iv'),
    ('arms', 'jagras-vambraces-iv'),
    ('waist', 'anja-coil-iv'),
    ('legs', 'rath-heart-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-flames', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- rhodes / intimidation-charge-enhancement
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'rhodes'), 'intimidation-charge-enhancement', 0, '{"vi":"Intimidation + Charge Enhancement"}'::jsonb, '{"vi":"Quái thường, nhắm đầu để stun"}'::jsonb, '{"vi":"Intimidation là skill tốt nhất cho Hammer."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'ice'),
    (SELECT id FROM public.weapons WHERE slug = 'diablos-sledge-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('radobaans-bulwark', NULL, 0),
    ('charge-enhancement', 6, 1),
    ('intimidation', 4, 2),
    ('fearless', 2, 3),
    ('unleashed', 1, 4),
    ('breaker', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'baan-helm-iv'),
    ('chest', 'baan-mail-iv'),
    ('arms', 'baan-vambraces-iv'),
    ('waist', 'radiant-anja-coil-iv'),
    ('legs', 'chainmail-trousers-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-frost', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- rhodes / ice-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'rhodes'), 'ice-vs-radiant', 1, '{"vi":"Ice vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Băng"}'::jsonb, '{"vi":"Max Ice Damage Up, Charge Enhancement cho đòn tụ lực Rhodes dùng thường xuyên."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'ice'),
    (SELECT id FROM public.weapons WHERE slug = 'diablos-sledge-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('radobaans-bulwark', NULL, 0),
    ('silence-of-the-veins', NULL, 1),
    ('ice-damage-up', 7, 2),
    ('charge-enhancement', 5, 3),
    ('unleashed', 1, 4)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'baan-helm-iv'),
    ('chest', 'high-metal-mail-iv'),
    ('arms', 'baan-vambraces-iv'),
    ('waist', 'chainmail-belt-iv'),
    ('legs', 'high-metal-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-frost', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- ouyang / counter-boost-pierce
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'ouyang'), 'counter-boost-pierce', 0, '{"vi":"Counter Boost + Pierce"}'::jsonb, '{"vi":"Quái thường"}'::jsonb, '{"vi":"Counter Boost dễ kích với kit Ouyang; Pierce tăng chỉ số hệ."}'::jsonb, 'normal', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-spike-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('counter-boost', 7, 0),
    ('pierce', 4, 1),
    ('guard-technique', 2, 2),
    ('weakspot-follow-up', 2, 3),
    ('rejuvenation', 1, 4),
    ('insight', 1, 5)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-kadachi-helm-iv'),
    ('chest', 'ruger-aidal-guard-iv'),
    ('arms', 'vespoid-vambraces-iv'),
    ('waist', 'diablos-coil-iv'),
    ('legs', 'radiant-barroth-greaves-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;
-- ouyang / water-vs-radiant
WITH b AS (
  INSERT INTO public.builds (character_id, slug, ord, name, when_to_use, rationale, target, element_id,
    weapon_id, weapon_label, is_inferred, source_id, valid_from_patch, attributes)
  VALUES ((SELECT id FROM public.characters WHERE slug = 'ouyang'), 'water-vs-radiant', 1, '{"vi":"Water vs Radiant"}'::jsonb, '{"vi":"Quái Radiant yếu Nước"}'::jsonb, '{"vi":"Nguồn chỉ công bố một phần build này."}'::jsonb, 'radiant', (SELECT id FROM public.elements WHERE slug = 'water'),
    (SELECT id FROM public.weapons WHERE slug = 'radiant-water-spike-iv'), NULL, false, (SELECT id FROM public.sources WHERE slug = 'gamewith-best-builds'), (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{}'::jsonb)
  RETURNING id
)
, s AS (
  INSERT INTO public.build_skills (build_id, skill_id, level, ord)
  SELECT b.id, k.id, x.level::int, x.ord FROM b, (VALUES
    ('water-damage-up', 7, 0),
    ('pierce', NULL, 1)
  ) AS x(slug, level, ord) JOIN public.armor_skills k ON k.slug = x.slug
)
, a AS (
  INSERT INTO public.build_armor (build_id, slot_id, armor_piece_id)
  SELECT b.id, sl.id, ap.id FROM b, (VALUES
    ('head', 'radiant-diablos-helm-v'),
    ('chest', 'tzitzi-mail-iv'),
    ('arms', 'radiant-jyura-vambraces-iv')
  ) AS x(slot, slug) JOIN public.armor_slots sl ON sl.slug = x.slot JOIN public.armor_pieces ap ON ap.slug = x.slug
)
INSERT INTO public.build_visages (build_id, slot_id, visage_id, is_inferred)
SELECT b.id, vs.id, v.id, x.inferred FROM b, (VALUES
  ('set4', 'ink-of-water', true)
) AS x(slot, slug, inferred) JOIN public.visage_slots vs ON vs.slug = x.slot JOIN public.visages v ON v.slug = x.slug;

-- Team
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('lua-manh-nhat', '{"vi":"Lửa – mạnh nhất"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'fire'), false, '{"vi":"Squadmate của Freya kích khi né thành công, hợp lối né-phản của Midori. Bật Ulti Ryunosuke và Stylia ngay trước đòn đặc biệt của Midori. Cẩn thận suppress làm Midori khó phản đòn."}'::jsonb, '{"vi":"Arkaya thay Stylia; Keres hoặc Raya thay Freya."}'::jsonb, 0, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'midori', true),
  (2, 'freya', false),
  (3, 'ryunosuke', false),
  (4, 'stylia', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('nuoc', '{"vi":"Nước"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'water'), false, '{"vi":"Dễ kiếm qua gacha thường. Insight của Ouyang Varen xoá trạng thái xấu và tăng phá bộ phận."}'::jsonb, '{"vi":"Arkaya thay Ouyang Varen; Keres hoặc Haze thay Stylia."}'::jsonb, 1, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'pepper', true),
  (2, 'ouyang', false),
  (3, 'stylia', false),
  (4, 'madelyn', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('sam', '{"vi":"Sấm"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'thunder'), false, '{"vi":"Giữ quái bằng Ulti Luxheart/Freya, bật Ulti Stylia rồi xả đòn đặc biệt. Insight Dazzling Display của Luxheart tăng damage lên quái bị choáng."}'::jsonb, '{"vi":"Arkaya hoặc Haze thay Stylia; Fated Adventurer (GS) thay Freya."}'::jsonb, 2, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'luka', true),
  (2, 'luxheart', false),
  (3, 'freya', false),
  (4, 'stylia', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('bang', '{"vi":"Băng"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'ice'), false, '{"vi":"Fated Adventurer cầm Heavy Bowgun băng làm main. Cho Rhodes cầm vũ khí tê liệt để kéo dài suppress."}'::jsonb, '{"vi":"Madelyn thay Rhodes nếu thiếu."}'::jsonb, 3, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'fa', true),
  (2, 'freya', false),
  (3, 'rhodes', false),
  (4, 'stylia', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('rong', '{"vi":"Rồng"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'dragon'), false, '{"vi":"Khiên Arkaya + suppress Freya giữ an toàn, Keres và Stylia chồng damage rồng. Có thể để Arkaya làm main. Mạnh vs Elder Dragon."}'::jsonb, '{"vi":"Pyro hoặc Fated Adventurer (GS) thay Keres/Freya; Luxheart thay Freya/Stylia."}'::jsonb, 4, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'keres', true),
  (2, 'arkaya', false),
  (3, 'freya', false),
  (4, 'stylia', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('lua-chua-co-freya-stylia', '{"vi":"Lửa – chưa có Freya/Stylia"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'fire'), false, '{"vi":"Chồng buff lên Midori; Fated Adventurer làm suppress."}'::jsonb, '{"vi":"Fated Adventurer cầm Long Sword lửa."}'::jsonb, 5, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'midori', true),
  (2, 'ryunosuke', false),
  (3, 'fa', false),
  (4, 'haze', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('sam-chua-co-freya-stylia', '{"vi":"Sấm – chưa có Freya/Stylia"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'thunder'), false, '{"vi":"Bắn tầm xa vừa né vừa đánh. Chú ý góc bắn xuyên."}'::jsonb, '{"vi":"Fated Adventurer cầm Great Sword sấm."}'::jsonb, 6, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'luka', true),
  (2, 'luxheart', false),
  (3, 'fa', false),
  (4, 'haze', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('rong-chua-co-freya-stylia', '{"vi":"Rồng – chưa có Freya/Stylia"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'dragon'), false, '{"vi":"Chồng buff rồng, hồi máu, khiên giảm sát thương."}'::jsonb, '{"vi":"Pyro làm main cũng được."}'::jsonb, 7, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'arkaya', true),
  (2, 'keres', false),
  (3, 'pyro', false),
  (4, 'haze', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('lua-gia-re', '{"vi":"Lửa giá rẻ"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'fire'), false, '{"vi":"Mọi slot đều tăng damage lửa. Bỏ Raya khi đánh Elder Dragon vì bẫy hố vô tác dụng."}'::jsonb, '{"vi":"Slot 4: Madelyn hoặc Haze (buff mọi hệ)."}'::jsonb, 8, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'midori', true),
  (2, 'ryunosuke', false),
  (3, 'raya', false),
  (4, NULL, false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('f2p-lua', '{"vi":"F2P Lửa"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'fire'), true, '{"vi":"Fated Adventurer cầm Great Sword lửa. Chỉ cần SR."}'::jsonb, '{"vi":"Thiếu máu hoặc không có Luxheart: thay Madelyn."}'::jsonb, 9, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'fa', true),
  (2, 'raya', false),
  (3, 'ryunosuke', false),
  (4, 'luxheart', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;
WITH t AS (
  INSERT INTO public.teams (slug, name, element_id, is_f2p, note, swaps, ord, valid_from_patch, attributes)
  VALUES ('f2p-nuoc-da-dung', '{"vi":"F2P Nước đa dụng"}'::jsonb, (SELECT id FROM public.elements WHERE slug = 'water'), true, '{"vi":"Madelyn hồi máu, Ouyang đỡ đòn, Luxheart khoá quái để bảo vệ Fated Adventurer."}'::jsonb, '{"vi":"Quái không yếu nước: thay Ouyang bằng SSR đánh đúng hệ yếu."}'::jsonb, 10, (SELECT id FROM public.game_patches WHERE version = '1.0.9'), '{"source":"gamewith-best-team"}'::jsonb)
  RETURNING id
)
INSERT INTO public.team_members (team_id, slot, character_id, is_main)
SELECT t.id, x.slot, c.id, x.is_main FROM t, (VALUES
  (1, 'fa', true),
  (2, 'madelyn', false),
  (3, 'ouyang', false),
  (4, 'luxheart', false)
) AS x(slot, slug, is_main) LEFT JOIN public.characters c ON c.slug = x.slug;

COMMIT;
