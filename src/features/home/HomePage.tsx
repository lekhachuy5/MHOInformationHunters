import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCharacters, usePatches } from '@/api/queries';
import type { CharacterListItem } from '@/api/types';
import { usePatch } from '@/app/PatchProvider';
import { CharacterArt } from '@/components/CharacterArt';
import { HeroBackdrop, HeroScrim } from '@/components/HeroBackdrop';
import { useBanner } from '@/lib/images';
import { CharacterCard } from '@/components/CharacterCard';
import { ElementCrest } from '@/components/ElementCrest';
import { PatchSelect } from '@/components/PatchSelect';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang, type I18nText } from '@/lib/i18n';
import { cn, elementVars } from '@/lib/cn';

type FilterKey = 'element' | 'adv_class' | 'rarity';
interface Option {
  value: string;
  label: I18nText | string;
  color?: string;
  light?: string;
}

export function HomePage() {
  const { t, tt } = useLang();
  const { patch } = usePatch();
  const { data: patches } = usePatches();
  const { data, isLoading, error, refetch } = useCharacters();
  const [filters, setFilters] = useState<Record<FilterKey, string | null>>({ element: null, adv_class: null, rarity: null });
  const [tier, setTier] = useState<string | null>(null);
  const gridRef = useRef<HTMLElement>(null);

  const viewing = patch ?? patches?.find((p) => p.status === 'published')?.version;
  const topTier = useMemo(() => {
    const best = data?.[0]?.tier;
    return best ? data!.filter((c) => c.tier === best).slice(0, 6) : [];
  }, [data]);

  const options = useMemo(() => {
    const uniq = (key: FilterKey, label: (c: CharacterListItem) => I18nText | string) => {
      const map = new Map<string, Option & { count: number; lead: CharacterListItem }>();
      data?.forEach((c) => {
        const cur = map.get(c[key]);
        if (cur) cur.count += 1;
        else
          map.set(c[key], {
            value: c[key],
            label: label(c),
            count: 1,
            lead: c,
            ...(key === 'element' ? { color: c.element_color, light: c.element_color_light } : {}),
          });
      });
      return [...map.values()];
    };
    return {
      element: uniq('element', (c) => c.element_name),
      adv_class: uniq('adv_class', (c) => c.class_name),
      rarity: uniq('rarity', (c) => c.rarity),
    };
  }, [data]);

  /** 3 vai trò đông nhất (bỏ "mọi class") cho hàng ô vát chéo. */
  const roles = useMemo(
    () => options.adv_class.filter((o) => o.value !== 'all' && o.lead.adv_class !== 'all').sort((a, b) => b.count - a.count).slice(0, 3),
    [options.adv_class],
  );

  const tiers = useMemo(() => {
    const seen = new Map<string, string | null>();
    data?.forEach((c) => c.tier && !seen.has(c.tier) && seen.set(c.tier, c.tier_color));
    return [...seen.entries()];
  }, [data]);

  const list = useMemo(
    () =>
      (data ?? []).filter(
        (c) =>
          (!tier || c.tier === tier) &&
          (!filters.element || c.element === filters.element) &&
          (!filters.adv_class || c.adv_class === filters.adv_class) &&
          (!filters.rarity || c.rarity === filters.rarity),
      ),
    [data, filters, tier],
  );

  const anyFilter = Boolean(filters.element || filters.adv_class || filters.rarity);
  const toggle = (key: FilterKey, value: string) => setFilters((f) => ({ ...f, [key]: f[key] === value ? null : value }));
  const pickRole = (value: string) => {
    setFilters((f) => ({ ...f, adv_class: value }));
    setTier(null);
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      <h1 className="sr-only">{t('home.heroTitle')}</h1>

      {/* ------------------------------------------------------------ Hero carousel */}
      {isLoading ? <Skeleton className="h-[560px] lg:h-[620px]" /> : topTier.length > 0 && <HeroCarousel items={topTier} />}

      <div className="mx-auto max-w-page px-4 sm:px-5">
        {/* ------------------------------------------------------------ Ô vát chéo theo vai trò */}
        {roles.length > 0 && (
          <section className="relative z-10 -mt-10 lg:-mt-14" aria-label={t('home.byClass')}>
            <div className="grid gap-2 sm:grid-cols-3 sm:gap-0">
              {roles.map((r, i) => (
                <RoleTile
                  key={r.value}
                  index={i}
                  total={roles.length}
                  label={tt(r.label as I18nText)}
                  count={r.count}
                  lead={r.lead}
                  active={filters.adv_class === r.value}
                  onClick={() => pickRole(r.value)}
                />
              ))}
            </div>
          </section>
        )}

        {/* ------------------------------------------------------------ Lưới có tab */}
        <section ref={gridRef} className="scroll-mt-24 pt-14 lg:pt-20" aria-labelledby="grid-title">
          <div className="flex flex-col gap-4 border-b border-[var(--line-soft)] lg:flex-row lg:items-end lg:justify-between">
            <h2 id="grid-title" className="section-title accent-bar pb-3 lg:pb-4">
              {t('home.browse')}
            </h2>
            <div className="no-scrollbar -mx-4 flex overflow-x-auto px-4 lg:mx-0 lg:px-0" role="tablist" aria-label="Tier">
              <TierTab on={tier === null} onClick={() => setTier(null)}>
                {t('home.tabAll')}
              </TierTab>
              {tiers.map(([tk]) => (
                <TierTab key={tk} on={tier === tk} onClick={() => setTier(tier === tk ? null : tk)}>
                  Tier {tk}
                </TierTab>
              ))}
            </div>
          </div>

          {/* Bộ lọc phụ */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <FilterGroup label={t('filters.element')}>
              {options.element.map((o) => (
                <FilterChip key={o.value} active={filters.element === o.value} onClick={() => toggle('element', o.value)} title={tt(o.label as I18nText)}>
                  <ElementCrest element={o.value} color={o.color} light={o.light} size={22} />
                  <span className="hidden sm:inline">{tt(o.label as I18nText)}</span>
                </FilterChip>
              ))}
            </FilterGroup>
            <FilterGroup label={t('filters.class')}>
              {options.adv_class.map((o) => (
                <FilterChip key={o.value} active={filters.adv_class === o.value} onClick={() => toggle('adv_class', o.value)}>
                  {tt(o.label as I18nText)}
                </FilterChip>
              ))}
            </FilterGroup>
            <FilterGroup label={t('filters.rarity')}>
              {options.rarity.map((o) => (
                <FilterChip key={o.value} active={filters.rarity === o.value} onClick={() => toggle('rarity', o.value)}>
                  {o.label as string}
                </FilterChip>
              ))}
            </FilterGroup>
            <div className="flex items-center gap-4 text-[13px] text-[var(--mute)] lg:ml-auto">
              <span className="tabular-nums">{t('home.count', { count: list.length })}</span>
              {(anyFilter || tier) && (
                <button
                  type="button"
                  className="min-h-[44px] font-bold uppercase tracking-[0.1em] text-[var(--accent)] hover:text-[var(--accent-light)]"
                  onClick={() => {
                    setFilters({ element: null, adv_class: null, rarity: null });
                    setTier(null);
                  }}
                >
                  {t('home.clearFilters')}
                </button>
              )}
            </div>
          </div>

          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : isLoading ? (
            <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <Skeleton key={i} className="aspect-[4/4]" />
              ))}
            </div>
          ) : list.length === 0 ? (
            <div className="mt-6">
              <EmptyState>{t('home.empty')}</EmptyState>
            </div>
          ) : (
            <motion.div
              key={`${tier}-${filters.element}-${filters.adv_class}-${filters.rarity}`}
              className="mt-6 grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3 xl:grid-cols-4"
              initial="hidden"
              animate="show"
              variants={{ show: { transition: { staggerChildren: 0.035 } } }}
            >
              {list.map((c) => (
                <CharacterCard key={c.slug} c={c} />
              ))}
            </motion.div>
          )}
        </section>
      </div>

      {/* ------------------------------------------------------------ Mảng ghép hình thoi → thay đổi patch */}
      {viewing && data && data.length > 0 && <PatchMosaic version={viewing} characters={data} />}
    </div>
  );
}

// ===========================================================================
// Hero carousel – nhân vật đầu bảng, tự chuyển 7s (tắt khi reduced-motion / đang hover)
// ===========================================================================
function HeroCarousel({ items }: { items: CharacterListItem[] }) {
  const { t, tt } = useLang();
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const c = items[index % items.length]!;
  const banner = useBanner(c.slug);

  useEffect(() => {
    if (reduce || paused || items.length < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % items.length), 7000);
    return () => window.clearTimeout(id);
  }, [index, paused, reduce, items.length]);

  return (
    <section
      className="relative h-[560px] overflow-hidden sm:h-[600px] lg:h-[640px]"
      aria-roledescription="carousel"
      aria-label={t('home.topTier')}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={c.slug}
          className="absolute inset-0"
          style={elementVars(c.element_color, c.element_color_light)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
        >
          {banner && <HeroBackdrop banner={banner} color={c.element_color} />}
          {/* Key art chiếm nửa phải, tràn ra sau chữ */}
          <CharacterArt
            slug={c.slug}
            name={c.name}
            element={c.element}
            color={c.element_color}
            light={c.element_color_light}
            variant="hero"
            bare={Boolean(banner)}
            className="absolute inset-0 opacity-60 [--art-shift:22%] lg:left-[38%] lg:opacity-100 lg:[--art-shift:0%] lg:[mask-image:linear-gradient(90deg,transparent,black_30%)]"
          />
          {/* Lớp tối: trái → phải và dưới → trên để chữ luôn đọc được */}
          <HeroScrim banner={banner} />
        </motion.div>
      </AnimatePresence>

      <div className="relative mx-auto flex h-full max-w-page flex-col justify-end px-4 pb-24 sm:px-5 lg:pb-36">
        <AnimatePresence mode="wait">
          <motion.div
            key={c.slug}
            className="max-w-xl"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            style={elementVars(c.element_color, c.element_color_light)}
            aria-live="polite"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag">Tier {c.tier}</span>
              <span className="tag-outline">{c.rarity}</span>
              <span className="tag-outline" style={{ color: 'var(--el-light)', boxShadow: 'inset 0 0 0 1px var(--el-light)' }}>
                {tt(c.element_name)}
              </span>
            </div>
            <h2 className="text-metal mt-4 text-[64px] leading-[0.86] sm:text-[96px] lg:text-[120px]">{c.name}</h2>
            <p className="mt-2 text-[13px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-soft)]">
              {tt(c.class_name)}
              <span className="mx-2 text-[var(--accent)]" aria-hidden>
                /
              </span>
              {c.weapon_type ? tt(c.weapon_name) : t('character.allWeapons')}
            </p>
            <p className="mt-4 line-clamp-3 max-w-[46ch] text-[15px] leading-relaxed text-[var(--ink-soft)]">{tt(c.summary)}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link to={`/c/${c.slug}`} className="btn-primary btn">
                {t('home.viewBuild')}
              </Link>
              <div className="sm:hidden [&>label]:flex">
                <PatchSelect />
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bộ chọn slide: chấm (mobile) / thẻ nhỏ có thanh tiến độ (desktop) */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex max-w-page items-end justify-center gap-2 px-4 pb-6 sm:px-5 lg:justify-end lg:pb-[84px]">
          {items.map((it, i) => {
            const on = i === index;
            return (
              <button
                key={it.slug}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={t('home.slide', { name: it.name })}
                aria-current={on}
                style={elementVars(it.element_color, it.element_color_light)}
                className="group relative flex h-11 w-7 items-center justify-center lg:h-auto lg:w-[132px] lg:flex-col lg:items-stretch lg:justify-start lg:gap-0 lg:bg-black/40 lg:text-left lg:backdrop-blur-sm"
              >
                {/* Chấm cho mobile */}
                <span className={cn('h-2 w-2 rotate-45 transition-colors lg:hidden', on ? 'bg-[var(--accent)]' : 'bg-white/35')} />
                {/* Thẻ nhỏ cho desktop */}
                <span className="relative hidden h-[3px] w-full overflow-hidden bg-white/15 lg:block">
                  {on && (
                    <span
                      key={`${it.slug}-${paused}`}
                      className="absolute inset-0 origin-left bg-[var(--accent)]"
                      style={reduce || paused ? undefined : { animation: 'progress 7s linear forwards' }}
                    />
                  )}
                </span>
                <span className="hidden items-center gap-2 px-2.5 py-2 lg:flex">
                  <ElementCrest element={it.element} color={it.element_color} light={it.element_color_light} size={22} />
                  <span className={cn('truncate font-display text-[15px] font-bold uppercase', on ? 'text-white' : 'text-[var(--mute)] group-hover:text-white')}>
                    {it.name}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ===========================================================================
// Ô vát chéo (vai trò) – hai ô ngoài vát một cạnh, ô giữa vát hai cạnh, khít nhau
// ===========================================================================
function RoleTile({ index, total, label, count, lead, active, onClick }: {
  index: number;
  total: number;
  label: string;
  count: number;
  lead: CharacterListItem;
  active: boolean;
  onClick: () => void;
}) {
  const { t } = useLang();
  const s = '32px';
  const first = index === 0;
  const last = index === total - 1;
  const clip = `polygon(${first ? '0' : s} 0, 100% 0, ${last ? '100%' : `calc(100% - ${s})`} 100%, 0 100%)`;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn('group relative h-[120px] overflow-hidden text-left sm:h-[190px] sm:[clip-path:var(--clip)]', !first && 'sm:-ml-6')}
      style={{ ['--clip' as string]: clip, ...elementVars(lead.element_color, lead.element_color_light) }}
    >
      <CharacterArt
        slug={lead.slug}
        name={lead.name}
        element={lead.element}
        color={lead.element_color}
        light={lead.element_color_light}
        variant="tile"
        className="absolute inset-0 transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-[linear-gradient(0deg,rgba(10,6,24,.92),rgba(10,6,24,.25)_70%)]" />
      <span className="relative flex h-full flex-col items-center justify-end gap-2 px-10 pb-6 text-center">
        <span className={cn('tag', !active && 'bg-white text-[var(--accent-ink)] group-hover:bg-[var(--accent)]')}>{label}</span>
        <span className="font-display text-[22px] font-extrabold uppercase leading-none text-white">{t('home.classCount', { count })}</span>
      </span>
      {active && <span className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--accent)]" aria-hidden />}
    </button>
  );
}

// ===========================================================================
// Mảng ghép hình thoi – lưới vuông xoay 45°, mỗi ô là key art một nhân vật
// ===========================================================================
function PatchMosaic({ version, characters }: { version: string; characters: CharacterListItem[] }) {
  const { t } = useLang();
  const cells = Array.from({ length: 48 }, (_, i) => characters[(i * 5) % characters.length]!);
  return (
    <section className="relative mt-24 h-[440px] overflow-hidden sm:h-[500px]" aria-labelledby="mosaic-title">
      <div className="pointer-events-none absolute left-1/2 top-1/2 grid w-[1500px] -translate-x-1/2 -translate-y-1/2 rotate-45 grid-cols-8 gap-2.5" aria-hidden>
        {cells.map((c, i) => (
          <div key={i} className="relative aspect-square overflow-hidden opacity-80">
            <CharacterArt
              slug={c.slug}
              name={c.name}
              element={c.element}
              color={c.element_color}
              light={c.element_color_light}
              variant="tile"
              className="absolute inset-[-21%] -rotate-45"
            />
          </div>
        ))}
      </div>
      {/* Lớp tối ở giữa để chữ nổi */}
      <div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(19,14,36,.96),rgba(19,14,36,.75)_55%,rgba(19,14,36,.15))]" />
      <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,var(--bg),transparent)]" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(0deg,var(--bg),transparent)]" />

      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <GuildGlyph />
        <h2 id="mosaic-title" className="mt-4 text-[44px] leading-none text-white sm:text-[64px]">
          {t('patch.changes', { version })}
        </h2>
        <p className="mt-3 max-w-md text-[var(--ink-soft)]">{t('home.mosaicSub')}</p>
        <Link to={`/patch/${version}`} className="btn mt-6">
          {t('home.mosaicCta')}
        </Link>
      </div>
    </section>
  );
}

function GuildGlyph() {
  return (
    <svg viewBox="0 0 48 48" className="h-14 w-14" aria-hidden>
      <polygon points="24,2 44,13 44,35 24,46 4,35 4,13" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M14 34 32 13m0 0 2.5-1-1 2.5M34 34 16 13m0 0-2.5-1 1 2.5" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

// ===========================================================================
// Tab tier + bộ lọc
// ===========================================================================
function TierTab({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={onClick}
      className={cn(
        'relative min-h-[48px] shrink-0 whitespace-nowrap px-4 text-[12px] font-bold uppercase tracking-[0.12em] transition-colors',
        on ? 'text-white' : 'text-[var(--mute)] hover:text-white',
      )}
    >
      {children}
      {on && <motion.span layoutId="tier-tab" className="absolute inset-x-3 -bottom-px h-[3px] bg-[var(--accent)]" />}
    </button>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      <span className="label mr-1">{label}</span>
      {children}
    </div>
  );
}

function FilterChip({ active, onClick, title, children }: { active: boolean; onClick: () => void; title?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={cn(
        'inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-[13px] font-semibold transition-colors',
        active
          ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
          : 'bg-[var(--surface)] text-[var(--ink-soft)] shadow-[inset_0_0_0_1px_var(--line-soft)] hover:bg-[var(--surface-2)] hover:text-white',
      )}
    >
      {children}
    </button>
  );
}

