import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useCharacters, usePrefetchProfile } from '@/api/queries';
import type { Build, CharacterProfile } from '@/api/types';
import { CharacterArt } from '@/components/CharacterArt';
import { ElementCrest } from '@/components/ElementCrest';
import { EmberField } from '@/components/EmberField';
import { InferredBadge, TierBadge } from '@/components/badges';
import { Skeleton } from '@/components/feedback';
import { useLang } from '@/lib/i18n';
import { useSkins } from '@/lib/images';
import { cn, elementVars } from '@/lib/cn';

export const TABS = ['build', 'skill', 'team', 'equip', 'visage'] as const;
export type TabKey = (typeof TABS)[number];

// ---------------------------------------------------------------------------
// CharacterRail – danh sách nhân vật bên trái (dọc ≥960px, cuộn ngang < 960px)
// ---------------------------------------------------------------------------
export function CharacterRail({ active }: { active: string }) {
  const { data, isLoading } = useCharacters();
  const prefetch = usePrefetchProfile();
  return (
    <nav
      aria-label="Adventurers"
      className="scroll-thin sticky top-[65px] z-30 -mx-4 border-b border-[var(--line-soft)] bg-[color-mix(in_srgb,var(--bar)_94%,transparent)] px-4 backdrop-blur-md lg:top-[89px] lg:mx-0 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
    >
      <p className="label mb-3 hidden lg:block">Adventurers</p>
      <ul className="no-scrollbar flex gap-1 overflow-x-auto py-2 lg:flex-col lg:gap-0 lg:overflow-visible lg:py-0">
        {isLoading &&
          Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-11 w-32 lg:w-full" />
            </li>
          ))}
        {data?.map((c) => {
          const on = c.slug === active;
          return (
            <li key={c.slug} className="shrink-0">
              <Link
                to={`/c/${c.slug}`}
                onMouseEnter={() => void prefetch(c.slug)}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-[44px] items-center gap-2.5 px-3 text-[13px] font-semibold no-underline transition-colors',
                  on ? 'bg-[var(--surface-2)] text-white' : 'text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-white',
                )}
              >
                {on && <span className="absolute inset-x-2 bottom-0 h-[3px] bg-[var(--accent)] lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[3px]" aria-hidden />}
                <ElementCrest element={c.element} color={c.element_color} light={c.element_color_light} size={20} />
                <span className="flex-1 whitespace-nowrap">{c.name}</span>
                <TierBadge tier={c.tier} color={c.tier_color} size="sm" className="hidden lg:inline-flex" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// HeroBanner – tràn viền: key art bên phải, tên in hoa cỡ lớn, thông số, nút trước/sau
// ---------------------------------------------------------------------------
export function HeroBanner({ profile, tab }: { profile: CharacterProfile; tab: TabKey }) {
  const { t, tt, lang } = useLang();
  const reduce = useReducedMotion();
  const c = profile.character;
  const skins = useSkins(c.slug);
  const [skinIdx, setSkinIdx] = useState(0);
  const skin = skins[skinIdx] ?? skins[0];

  const lastChange = profile.last_change
    ? new Date(profile.last_change.at).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB')
    : null;

  const stats: [string, ReactNode][] = [
    [
      t('character.element'),
      <span key="el" className="inline-flex items-center gap-1.5" style={{ color: 'var(--el-light)' }}>
        <ElementCrest element={c.element.slug} size={20} />
        {tt(c.element.name)}
      </span>,
    ],
    [
      t('character.class'),
      <>
        {tt(c.class.name)}
        {c.class_note && <span className="ml-1 text-xs font-normal text-[var(--mute)]">({tt(c.class_note)})</span>}
      </>,
    ],
    [t('character.weapon'), c.weapon_type ? tt(c.weapon_type.name) : t('character.allWeapons')],
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <CharacterArt
          slug={c.slug}
          name={c.name}
          element={c.element.slug}
          color={c.element.color}
          light={c.element.color_light}
          variant="hero"
          srcOverride={skin?.image}
          frameOverride={skin?.frame?.hero}
          className="absolute inset-0 opacity-60 [--art-shift:22%] lg:left-[35%] lg:opacity-100 lg:[--art-shift:0%] lg:[mask-image:linear-gradient(90deg,transparent,black_30%)]"
        />
        <EmberField element={c.element.slug} color={c.element.color} light={c.element.color_light} className="absolute inset-0" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_90%,transparent)_34%,transparent_72%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--bg)_0%,transparent_50%)]" />
      </div>

      <div className="relative mx-auto flex min-h-[460px] max-w-page flex-col justify-end px-4 pb-10 pt-16 sm:px-5 lg:min-h-[520px] lg:pb-12">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-2xl"
        >
          <div className="flex flex-wrap items-center gap-2">
            {profile.tier && <span className="tag">Tier {profile.tier.slug}</span>}
            <span className="tag-outline">{c.rarity}</span>
            {c.is_protagonist && <span className="tag-outline">Fated Adventurer</span>}
          </div>

          <h1
            className={cn(
              'text-metal mt-4 leading-[0.84]',
              c.name.length > 12 ? 'text-[56px] sm:text-[80px] lg:text-[96px]' : 'text-[68px] sm:text-[104px] lg:text-[128px]',
            )}
          >
            {c.name}
          </h1>

          <p className="mt-5 max-w-[58ch] text-[15px] leading-relaxed text-[var(--ink-soft)] sm:text-base">{tt(c.summary)}</p>

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-4">
            {stats.map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mt-1 text-[15px] font-semibold text-white">{v}</dd>
              </div>
            ))}
          </dl>

          {skins.length > 1 && (
            <div className="mt-6">
              <p className="label">
                Skin
                {skin && <span className="ml-2 normal-case tracking-normal text-[var(--ink-soft)]">{tt(skin.name)}</span>}
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Skin">
                {skins.map((s, i) => (
                  <button
                    key={s.slug}
                    type="button"
                    role="radio"
                    aria-checked={i === skinIdx}
                    aria-label={tt(s.name)}
                    title={tt(s.name)}
                    onClick={() => setSkinIdx(i)}
                    className={cn(
                      'relative h-14 w-14 overflow-hidden bg-[var(--surface-2)] transition-[box-shadow,transform] hover:-translate-y-0.5',
                      i === skinIdx ? 'shadow-[inset_0_0_0_2px_var(--accent),0_0_0_1px_var(--accent)]' : 'shadow-[inset_0_0_0_1px_var(--line)]',
                    )}
                  >
                    <img src={s.icon ?? s.image} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
                  </button>
                ))}
              </div>
              {skin?.obtain_note && <p className="mt-2 max-w-md text-xs text-[var(--mute)]">{tt(skin.obtain_note)}</p>}
            </div>
          )}

          {lastChange && (
            <p className="mt-6 text-xs text-[var(--mute)]">
              {t('patch.lastUpdated', { date: lastChange, patch: profile.last_change?.patch ?? profile.patch.version })}
            </p>
          )}
        </motion.div>

        {/* Trước / sau – góc dưới phải như nút điều hướng carousel */}
        <div className="mt-8 flex gap-2 lg:absolute lg:bottom-12 lg:right-5 lg:mt-0">
          <StepLink to={profile.prev ? `/c/${profile.prev}/${tab}` : null} label={t('character.prev')} dir="left" />
          <StepLink to={profile.next ? `/c/${profile.next}/${tab}` : null} label={t('character.next')} dir="right" />
        </div>
      </div>
    </section>
  );
}

function StepLink({ to, label, dir }: { to: string | null; label: string; dir: 'left' | 'right' }) {
  const icon = (
    <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden>
      <path d={dir === 'left' ? 'M7.5 2 3.5 6l4 4' : 'M4.5 2l4 4-4 4'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  if (!to) return null;
  return (
    <Link to={to} className="btn px-4">
      {dir === 'left' && icon}
      {label}
      {dir === 'right' && icon}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// TabBar – chữ in hoa nhỏ, gạch vàng trượt (layoutId); mobile chỉ hiện icon trừ tab đang chọn
// ---------------------------------------------------------------------------
const TAB_ICONS: Record<TabKey, string> = {
  build: 'M4 20 14 10M14 10l2-6 4 4-6 2zM4 20l3-1-2-2z',
  skill: 'M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z',
  team: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5',
  equip: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z',
  visage: 'M12 2 21 7v10l-9 5-9-5V7z',
};

export function TabBar({ slug, active, query }: { slug: string; active: TabKey; query: string }) {
  const { t } = useLang();
  return (
    <div
      className="sticky top-[125px] z-20 border-b border-[var(--line-soft)] bg-[color-mix(in_srgb,var(--bg)_92%,transparent)] backdrop-blur-md lg:top-[65px]"
      role="tablist"
    >
      <div className="flex">
        {TABS.map((tab) => {
          const on = tab === active;
          return (
            <Link
              key={tab}
              role="tab"
              aria-selected={on}
              to={`/c/${slug}/${tab}${query}`}
              replace
              className={cn(
                'relative flex min-h-[52px] flex-1 items-center justify-center gap-2 px-2 text-[12px] font-bold uppercase tracking-[0.12em] no-underline transition-colors',
                on ? 'text-white' : 'text-[var(--mute)] hover:text-white',
              )}
            >
              <svg
                viewBox="0 0 24 24"
                className={cn('h-[17px] w-[17px] shrink-0', on && 'text-[var(--accent)]')}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
                aria-hidden
              >
                <path d={TAB_ICONS[tab]} />
              </svg>
              <span className={cn(on ? 'inline' : 'hidden sm:inline')}>{t(`tabs.${tab}`)}</span>
              {on && <motion.span layoutId="tab-underline" className="absolute inset-x-3 -bottom-px h-[3px] bg-[var(--accent)]" />}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// BuildSwitcher
// ---------------------------------------------------------------------------
export function BuildSwitcher({ builds, active, onChange }: {
  builds: Build[];
  active: number;
  onChange: (index: number) => void;
}) {
  const { t, tt } = useLang();
  if (builds.length <= 1) return null;
  return (
    <div className="scroll-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1.5" role="radiogroup" aria-label={t('tabs.build')}>
      {builds.map((b, i) => {
        const on = i === active;
        return (
          <button
            key={b.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(i)}
            style={b.element ? elementVars(b.element.color, b.element.color_light) : undefined}
            className={cn(
              'flex min-h-[44px] shrink-0 items-center gap-2 px-3.5 text-left text-[13px] transition-colors',
              on
                ? 'bg-[var(--surface-2)] text-white shadow-[inset_0_0_0_1px_var(--accent),inset_0_-3px_0_var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--ink-soft)] shadow-[inset_0_0_0_1px_var(--line-soft)] hover:bg-[var(--surface-2)] hover:text-white',
            )}
          >
            {b.element && <ElementCrest element={b.element.slug} color={b.element.color} light={b.element.color_light} size={20} />}
            <span className="whitespace-nowrap font-semibold">{tt(b.name)}</span>
            {b.target === 'radiant' && <span className="tag h-5 px-1.5 text-[10px]">{t('build.radiant')}</span>}
            {b.is_inferred && <InferredBadge className="text-[11px]" />}
          </button>
        );
      })}
    </div>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={cn('section-title accent-bar mb-5 text-[24px]', className)}>{children}</h2>;
}
