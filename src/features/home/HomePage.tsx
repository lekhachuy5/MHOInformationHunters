import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useCharacters, usePatches } from '@/api/queries';
import type { CharacterListItem } from '@/api/types';
import { usePatch } from '@/app/PatchProvider';
import { CharacterCard } from '@/components/CharacterCard';
import { EmberField } from '@/components/EmberField';
import { PatchSelect } from '@/components/PatchSelect';
import { TierBadge } from '@/components/badges';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang, type I18nText } from '@/lib/i18n';
import { cn } from '@/lib/cn';

type FilterKey = 'element' | 'adv_class' | 'rarity';

export function HomePage() {
  const { t, tt } = useLang();
  const { patch } = usePatch();
  const { data: patches } = usePatches();
  const { data, isLoading, error, refetch } = useCharacters();
  const [filters, setFilters] = useState<Record<FilterKey, string | null>>({ element: null, adv_class: null, rarity: null });

  const viewing = patch ?? patches?.find((p) => p.status === 'published')?.version;

  const options = useMemo(() => {
    const uniq = (key: FilterKey, label: (c: CharacterListItem) => I18nText | string) => {
      const map = new Map<string, { value: string; label: I18nText | string; color?: string }>();
      data?.forEach((c) => {
        if (!map.has(c[key])) map.set(c[key], { value: c[key], label: label(c), color: key === 'element' ? c.element_color : undefined });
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

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <EmberField element="fire" color="#c9a25a" light="#e8c77a" className="absolute inset-0" />
        <div className="relative mx-auto max-w-page px-4 py-12 sm:py-16">
          <p className="label">{t('app.tagline')}</p>
          <h1 className="mt-2 font-display text-4xl font-black uppercase text-[var(--ink-strong)] sm:text-6xl">
            {t('home.heroTitle')}
          </h1>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {viewing && (
              <Link to={`/patch/${viewing}`} className="chip no-underline">
                {t('patch.label')} {viewing}
              </Link>
            )}
            <span className="text-sm text-[var(--ink-soft)]">{t('home.heroSub')}</span>
            <div className="sm:hidden">
              <PatchSelectMobile />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-page px-4">
        {/* Bộ lọc */}
        <div className="mt-6 flex flex-col gap-3">
          {(['element', 'adv_class', 'rarity'] as FilterKey[]).map((key) => (
            <div key={key} className="flex flex-wrap items-center gap-2">
              <span className="label w-20 shrink-0">{t(`filters.${key === 'adv_class' ? 'class' : key}`)}</span>
              <FilterChip active={!filters[key]} onClick={() => setFilters((f) => ({ ...f, [key]: null }))}>
                {t('home.all')}
              </FilterChip>
              {options[key].map((o) => (
                <FilterChip
                  key={o.value}
                  active={filters[key] === o.value}
                  color={o.color}
                  onClick={() => setFilters((f) => ({ ...f, [key]: f[key] === o.value ? null : o.value }))}
                >
                  {typeof o.label === 'string' ? o.label : tt(o.label)}
                </FilterChip>
              ))}
            </div>
          ))}
        </div>

        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 9 }, (_, i) => (
              <Skeleton key={i} className="h-[98px]" />
            ))}
          </div>
        ) : groups.count === 0 ? (
          <div className="mt-8">
            <EmptyState>{t('home.empty')}</EmptyState>
          </div>
        ) : (
          <>
            <p className="mt-6 text-xs text-[var(--mute)]">{t('home.count', { count: groups.count })}</p>
            {groups.list.map((g) => (
              <section key={g.tier} className="mt-6">
                <div className="mb-3 flex items-center gap-3">
                  <TierBadge tier={g.tier} color={g.color} size="md" />
                  <div className="h-px flex-1 bg-gradient-to-r from-[var(--line)] to-transparent" />
                </div>
                <motion.div
                  className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
                  initial="hidden"
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.055 } } }}
                >
                  {g.items.map((c) => (
                    <CharacterCard key={c.slug} c={c} />
                  ))}
                </motion.div>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

function FilterChip({ active, color, onClick, children }: {
  active: boolean;
  color?: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'cut cut-sm min-h-[36px] border px-3 text-xs font-bold uppercase tracking-wider transition-colors',
        active
          ? 'border-[var(--brass)] bg-[var(--surface-2)] text-[var(--ink-strong)]'
          : 'border-[var(--line-soft)] bg-[var(--surface)] text-[var(--mute)] hover:text-[var(--ink)]',
      )}
    >
      {color && <span className="mr-1.5 inline-block h-2 w-2 rotate-45" style={{ background: color }} />}
      {children}
    </button>
  );
}

/** Trên mobile, dropdown patch ở top bar bị ẩn cho gọn → hiện ở hero. */
function PatchSelectMobile() {
  return (
    <div className="[&>label]:flex">
      <PatchSelect />
    </div>
  );
}
