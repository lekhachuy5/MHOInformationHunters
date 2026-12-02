import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useCharacters, usePrefetchProfile } from '@/api/queries';
import type { Build, CharacterProfile } from '@/api/types';
import { ElementCrest } from '@/components/ElementCrest';
import { EmberField } from '@/components/EmberField';
import { InferredBadge, RarityBadge, StatPlate, TierBadge } from '@/components/badges';
import { Skeleton } from '@/components/feedback';
import { useImage } from '@/lib/images';
import { useLang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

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
      className="sticky top-16 z-30 -mx-4 border-b border-[var(--line)] bg-[var(--bar)] px-4 lg:top-20 lg:mx-0 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:px-0"
    >
      <ul className="scroll-thin flex gap-1.5 overflow-x-auto py-2 lg:flex-col lg:overflow-visible lg:py-0">
        {isLoading &&
          Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-11 w-32 lg:w-full" />
            </li>
          ))}
        {data?.map((c) => (
          <li key={c.slug} className="shrink-0">
            <Link
              to={`/c/${c.slug}`}
              onMouseEnter={() => void prefetch(c.slug)}
              aria-current={c.slug === active ? 'page' : undefined}
              className={cn(
                'cut cut-sm flex min-h-[44px] items-center gap-2 border px-2.5 text-sm no-underline transition-colors',
                c.slug === active
                  ? 'border-[var(--brass)] bg-[var(--surface-2)] text-[var(--ink-strong)]'
                  : 'border-transparent text-[var(--ink-soft)] hover:border-[var(--line)] hover:bg-[var(--surface)]',
              )}
            >
              <span className="h-2.5 w-2.5 shrink-0 rotate-45" style={{ background: c.element_color }} />
              <span className="flex-1 whitespace-nowrap font-semibold">{c.name}</span>
              <span className="hidden text-xs font-black text-[var(--mute)] lg:inline">{c.tier}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// ---------------------------------------------------------------------------
// HeroBanner
// ---------------------------------------------------------------------------
export function HeroBanner({ profile }: { profile: CharacterProfile }) {
  const { t, tt, lang } = useLang();
  const reduce = useReducedMotion();
  const c = profile.character;
  const portrait = useImage('characters', c.slug, 'portrait');
  const words = c.name.split(' ');
  const offsets = words.map((_, w) => words.slice(0, w).join('').length);

  const lastChange = profile.last_change
    ? new Date(profile.last_change.at).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-GB')
    : null;

  return (
    <section className="hud-frame">
      <div className="plate cut-lg relative">
      <div className="plate-inner cut-lg relative overflow-hidden">
        <EmberField element={c.element.slug} color={c.element.color} light={c.element.color_light} className="absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 82% 45%, color-mix(in srgb, var(--el) 45%, transparent), transparent 62%), linear-gradient(100deg, #0d0a08 30%, transparent 75%)',
          }}
        />
        {/* Huy hiệu hệ cỡ lớn làm nền */}
        <div className="pointer-events-none absolute -right-16 -top-10 opacity-[0.07] lg:hidden">
          <ElementCrest element={c.element.slug} size={320} />
        </div>
        <div className="relative grid gap-6 p-5 sm:p-8 lg:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <motion.div
                initial={reduce ? false : { scale: 0.4, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 }}
              >
                <TierBadge tier={profile.tier?.slug} color={profile.tier?.color} size="lg" />
              </motion.div>
              <div className="flex flex-col items-start gap-1">
                <RarityBadge rarity={c.rarity} />
                {c.is_protagonist && <span className="label">Protagonist</span>}
              </div>
            </div>

            <h1
              className={cn(
                'mt-4 font-display font-black uppercase leading-[0.95] text-[var(--ink-strong)]',
                c.name.length > 12 ? 'text-[36px] sm:text-[52px] lg:text-[60px]' : 'text-[44px] sm:text-[64px] lg:text-[76px]',
              )}
              style={{ textShadow: '0 2px 0 rgba(0,0,0,.7), 0 0 40px color-mix(in srgb, var(--el) 70%, transparent)' }}
              aria-label={c.name}
            >
              {/* Mỗi từ là một khối không ngắt dòng → chỉ xuống dòng giữa các từ */}
              {words.map((word, w) => (
                <span key={`${c.slug}-${w}`} aria-hidden className="inline-block whitespace-nowrap">
                  {word.split('').map((ch, i) => {
                    const n = offsets[w]! + i;
                    return (
                      <motion.span
                        key={i}
                        className="inline-block"
                        initial={reduce ? false : { opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: reduce ? 0 : n * 0.06, duration: 0.35 }}
                      >
                        {ch}
                      </motion.span>
                    );
                  })}
                  {w < words.length - 1 && '\u00a0'}
                </span>
              ))}
            </h1>

            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[var(--ink-soft)] sm:text-base">{tt(c.summary)}</p>

            <div className="mt-5 flex flex-wrap gap-2">
              <StatPlate label={t('character.element')}>
                <span style={{ color: 'var(--el-light)' }}>{tt(c.element.name)}</span>
              </StatPlate>
              <StatPlate label={t('character.class')}>
                {tt(c.class.name)}
                {c.class_note && <span className="ml-1 text-xs font-normal text-[var(--mute)]">({tt(c.class_note)})</span>}
              </StatPlate>
              <StatPlate label={t('character.weapon')}>
                {c.weapon_type ? tt(c.weapon_type.name) : t('character.allWeapons')}
              </StatPlate>
            </div>

            {lastChange && (
              <p className="mt-4 text-[11px] text-[var(--mute)]">
                {t('patch.lastUpdated', { date: lastChange, patch: profile.last_change?.patch ?? profile.patch.version })}
              </p>
            )}
          </div>

          <div className="relative hidden h-[280px] w-[280px] place-items-center self-center lg:grid">
            <div className="animate-slow-spin absolute inset-0 rounded-full border border-dashed border-[var(--brass)] opacity-40" />
            <div className="absolute inset-6 rounded-full border border-[var(--el)] opacity-40" />
            <div className="animate-bob relative">
              {portrait ? (
                <img src={portrait} alt={c.name} className="max-h-[320px] drop-shadow-[0_10px_30px_var(--el)]" />
              ) : (
                <ElementCrest element={c.element.slug} size={180} label={tt(c.element.name)} />
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// TabBar – gạch chân trượt (layoutId); mobile chỉ hiện icon trừ tab đang chọn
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
    <div className="sticky top-[7.75rem] z-20 border-b border-[var(--line)] bg-[var(--bar)] lg:top-16" role="tablist">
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
                'relative flex min-h-[48px] flex-1 items-center justify-center gap-2 px-2 text-sm font-bold uppercase tracking-wider no-underline transition-colors',
                on ? 'text-[var(--ink-strong)]' : 'text-[var(--mute)] hover:text-[var(--ink)]',
              )}
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden>
                <path d={TAB_ICONS[tab]} />
              </svg>
              <span className={cn(on ? 'inline' : 'hidden sm:inline')}>{t(`tabs.${tab}`)}</span>
              {on && (
                <motion.span
                  layoutId="tab-underline"
                  className="absolute inset-x-2 bottom-0 h-[3px]"
                  style={{ background: 'linear-gradient(90deg, var(--el), var(--el-light))', boxShadow: '0 0 12px var(--el)' }}
                />
              )}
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
    <div className="scroll-thin -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label={t('tabs.build')}>
      {builds.map((b, i) => (
        <button
          key={b.id}
          type="button"
          role="radio"
          aria-checked={i === active}
          onClick={() => onChange(i)}
          className={cn(
            'cut cut-sm flex min-h-[44px] shrink-0 items-center gap-2 border px-3 text-left text-sm transition-colors',
            i === active
              ? 'border-[var(--el)] bg-[var(--surface-2)] text-[var(--ink-strong)] glow-el'
              : 'border-[var(--line)] bg-[var(--surface)] text-[var(--ink-soft)] hover:border-[var(--brass)]',
          )}
        >
          {b.element && <span className="h-2 w-2 rotate-45" style={{ background: b.element.color }} />}
          <span className="font-semibold">{tt(b.name)}</span>
          {b.target === 'radiant' && <span className="chip text-[10px] text-[var(--brass-light)]">{t('build.radiant')}</span>}
          {b.is_inferred && <InferredBadge className="text-[10px]" />}
        </button>
      ))}
    </div>
  );
}

export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn('section-title mb-3 flex items-center gap-3', className)}>
      <span className="h-3 w-3 rotate-45 border border-[var(--brass)] bg-[var(--el)]" />
      {children}
    </h2>
  );
}
