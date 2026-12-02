import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCharacters, usePatches } from '@/api/queries';
import type { CharacterListItem } from '@/api/types';
import { usePatch } from '@/app/PatchProvider';
import { CharacterCard } from '@/components/CharacterCard';
import { ElementCrest } from '@/components/ElementCrest';
import { EmberField } from '@/components/EmberField';
import { GuildStandard } from '@/components/GuildStandard';
import { PatchSelect } from '@/components/PatchSelect';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang, type I18nText } from '@/lib/i18n';
import { cn } from '@/lib/cn';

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

  const viewing = patch ?? patches?.find((p) => p.status === 'published')?.version;
  const topTier = useMemo(() => {
    const best = data?.[0]?.tier;
    return best ? data!.filter((c) => c.tier === best) : [];
  }, [data]);

  const options = useMemo(() => {
    const uniq = (key: FilterKey, label: (c: CharacterListItem) => I18nText | string) => {
      const map = new Map<string, Option>();
      data?.forEach((c) => {
        if (!map.has(c[key])) {
          map.set(c[key], {
            value: c[key],
            label: label(c),
            ...(key === 'element' ? { color: c.element_color, light: c.element_color_light } : {}),
          });
        }
      });
      return [...map.values()];
    };
    return {
      element: uniq('element', (c) => c.element_name),
      adv_class: uniq('adv_class', (c) => c.class_name),
      rarity: uniq('rarity', (c) => c.rarity),
    };
  }, [data]);

  const groups = useMemo(() => {
    const filtered = (data ?? []).filter(
      (c) =>
        (!filters.element || c.element === filters.element) &&
        (!filters.adv_class || c.adv_class === filters.adv_class) &&
        (!filters.rarity || c.rarity === filters.rarity),
    );
    const byTier = new Map<string, { tier: string; color: string | null; items: CharacterListItem[] }>();
    filtered.forEach((c) => {
      const key = c.tier ?? '–';
      if (!byTier.has(key)) byTier.set(key, { tier: key, color: c.tier_color, items: [] });
      byTier.get(key)!.items.push(c);
    });
    return { list: [...byTier.values()], count: filtered.length };
  }, [data, filters]);

  const anyFilter = Boolean(filters.element || filters.adv_class || filters.rarity);

  return (
    <div>
      {/* ------------------------------------------------------------ Hero */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <EmberField element="fire" color="#c9a25a" light="#ffb35c" className="absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(700px 380px at 78% 30%, rgba(232,82,44,.16), transparent 70%), linear-gradient(180deg, transparent 60%, var(--bg))',
          }}
        />
        <div className="relative mx-auto max-w-page px-4 pb-10 pt-10 sm:pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
            <h1 className="text-metal max-w-3xl font-display text-[44px] font-black uppercase leading-[0.95] sm:text-[64px] lg:text-[76px]">
              {t('home.heroTitle')}
            </h1>
            <div className="max-w-sm lg:pb-2">
              <p className="text-[15px] leading-relaxed text-[var(--ink-soft)] sm:text-base">{t('home.heroSub')}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                {viewing && (
                  <Link to={`/patch/${viewing}`} className="btn no-underline">
                    {t('home.patchNotes', { version: viewing })}
                  </Link>
                )}
                <div className="sm:hidden [&>label]:flex">
                  <PatchSelect />
                </div>
              </div>
            </div>
          </div>

          {/* Cờ hiệu đầu bảng */}
          <div className="mt-10">
            <p className="mb-3 font-display text-base font-bold text-[var(--brass-light)]">
              {t('home.topTier')}
              {topTier[0]?.tier && <span className="ml-2 text-[var(--mute)]">Tier {topTier[0].tier}</span>}
            </p>
            <div className="scroll-thin -mx-4 flex gap-4 overflow-x-auto px-4 pb-3 pt-1 lg:mx-0 lg:px-0">
              {isLoading
                ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[280px] w-[150px] shrink-0" />)
                : topTier.map((c, i) => <GuildStandard key={c.slug} c={c} index={i} />)}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-page px-4">
        {/* ------------------------------------------------------------ Bộ lọc */}
        <div className="hud-frame mt-8 border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] p-4 sm:p-5">
          <div className="grid gap-4 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-x-6">
            <FilterRow label={t('filters.element')}>
              {options.element.map((o) => (
                <FilterChip
                  key={o.value}
                  active={filters.element === o.value}
                  onClick={() => setFilters((f) => ({ ...f, element: f.element === o.value ? null : o.value }))}
                >
                  <ElementCrest element={o.value} color={o.color} light={o.light} size={22} />
                  {tt(o.label as I18nText)}
                </FilterChip>
              ))}
            </FilterRow>
            <FilterRow label={t('filters.class')}>
              {options.adv_class.map((o) => (
                <FilterChip
                  key={o.value}
                  active={filters.adv_class === o.value}
                  onClick={() => setFilters((f) => ({ ...f, adv_class: f.adv_class === o.value ? null : o.value }))}
                >
                  {tt(o.label as I18nText)}
                </FilterChip>
              ))}
            </FilterRow>
            <FilterRow label={t('filters.rarity')}>
              {options.rarity.map((o) => (
                <FilterChip
                  key={o.value}
                  active={filters.rarity === o.value}
                  onClick={() => setFilters((f) => ({ ...f, rarity: f.rarity === o.value ? null : o.value }))}
                >
                  {o.label as string}
                </FilterChip>
              ))}
            </FilterRow>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-[var(--line-soft)] pt-3 text-[13px] text-[var(--mute)]">
            <span>{t('home.count', { count: groups.count })}</span>
            {anyFilter && (
              <button
                type="button"
                className="text-[var(--brass-light)] underline-offset-4 hover:underline"
                onClick={() => setFilters({ element: null, adv_class: null, rarity: null })}
              >
                {t('home.clearFilters')}
              </button>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------------ Danh sách theo tier */}
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }, (_, i) => (
              <Skeleton key={i} className="h-[100px]" />
            ))}
          </div>
        ) : groups.count === 0 ? (
          <div className="mt-10">
            <EmptyState>{t('home.empty')}</EmptyState>
          </div>
        ) : (
          groups.list.map((g) => (
            <section key={g.tier} className="mt-12 grid gap-4 lg:grid-cols-[96px_minmax(0,1fr)] lg:gap-6">
              <TierMark tier={g.tier} color={g.color} count={g.items.length} />
              <motion.div
                className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-40px' }}
                variants={{ show: { transition: { staggerChildren: 0.04 } } }}
              >
                {g.items.map((c) => (
                  <CharacterCard key={c.slug} c={c} />
                ))}
              </motion.div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}

/** Chữ tier khắc lớn, tô bằng màu tier. */
function TierMark({ tier, color, count }: { tier: string; color: string | null; count: number }) {
  const { t } = useLang();
  return (
    <div className="flex items-center gap-4 lg:sticky lg:top-24 lg:flex-col lg:items-start lg:self-start lg:gap-1">
      <span
        className="font-display text-[56px] font-black leading-none lg:text-[72px]"
        style={{
          background: color ?? '#6d7889',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          filter: 'drop-shadow(0 3px 0 rgba(0,0,0,.7))',
        }}
      >
        {tier}
      </span>
      <span className="h-px flex-1 bg-gradient-to-r from-[var(--line)] to-transparent lg:hidden" />
      <span className="text-[13px] text-[var(--mute)]">{t('home.count', { count })}</span>
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <span className="text-[13px] font-semibold text-[var(--mute)]">{label}</span>
      <div className="-mt-2 flex flex-wrap gap-2 lg:mt-0">{children}</div>
    </>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'cut cut-sm inline-flex min-h-[40px] items-center gap-2 border px-3 text-[13px] font-semibold transition-colors',
        active
          ? 'border-[var(--brass-light)] bg-[color-mix(in_srgb,var(--brass)_22%,var(--surface-2))] text-[var(--ink-strong)]'
          : 'border-[var(--line-soft)] bg-[var(--surface-2)] text-[var(--ink-soft)] hover:border-[var(--line)] hover:text-[var(--ink)]',
      )}
    >
      {children}
    </button>
  );
}
