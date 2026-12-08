import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCharacters, usePrefetchProfile } from '@/api/queries';
import type { CharacterListItem } from '@/api/types';
import { CharacterAvatar } from '@/components/CharacterAvatar';
import { ElementCrest } from '@/components/ElementCrest';
import { TierBadge } from '@/components/badges';
import { Skeleton } from '@/components/feedback';
import { useLang } from '@/lib/i18n';
import { cn, elementVars } from '@/lib/cn';

/** Số nhân vật tối đa hiện trong rail (desktop); muốn thấy thêm thì tìm / lọc. */
const LIMIT = 10;

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

function useIsDesktop() {
  const q = '(min-width: 960px)';
  const [on, setOn] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return on;
}

/**
 * Rail nhân vật bên trái trang nhân vật.
 *  - Desktop (≥960px): ô tìm kiếm (lọc ngay khi gõ, không phân biệt dấu), lọc theo hệ và tier,
 *    hiện tối đa 10 nhân vật – nhân vật đang xem luôn có mặt. Enter mở kết quả đầu, Esc xoá.
 *  - Mobile: thanh cuộn ngang đầy đủ như trước.
 * Mỗi dòng: ảnh đại diện viền màu hệ + tên + tier.
 */
export function CharacterRail({ active }: { active: string }) {
  const { t, tt } = useLang();
  const navigate = useNavigate();
  const { data, isLoading } = useCharacters();
  const prefetch = usePrefetchProfile();
  const desktop = useIsDesktop();
  const [q, setQ] = useState('');
  const [element, setElement] = useState<string | null>(null);
  const [tier, setTier] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const elements = useMemo(() => {
    const m = new Map<string, CharacterListItem>();
    data?.forEach((c) => !m.has(c.element) && m.set(c.element, c));
    return [...m.values()];
  }, [data]);
  const tiers = useMemo(() => {
    const m = new Map<string, string | null>();
    data?.forEach((c) => c.tier && !m.has(c.tier) && m.set(c.tier, c.tier_color));
    return [...m.entries()];
  }, [data]);

  const results = useMemo(() => {
    const n = normalize(q.trim());
    return (data ?? []).filter(
      (c) =>
        (!element || c.element === element) &&
        (!tier || c.tier === tier) &&
        (!n || normalize(`${c.name} ${tt(c.element_name)} ${tt(c.class_name)} ${tt(c.weapon_name)}`).includes(n)),
    );
  }, [data, q, element, tier, tt]);

  const filtering = Boolean(q.trim() || element || tier);
  const shown = useMemo(() => {
    if (!desktop) return data ?? [];
    const top = results.slice(0, LIMIT);
    const current = results.find((c) => c.slug === active);
    // Nhân vật đang xem luôn hiện (thay vào chỗ cuối nếu nằm ngoài top 10)
    if (current && !top.includes(current)) return [...top.slice(0, LIMIT - 1), current];
    return top;
  }, [desktop, data, results, active]);
  const hidden = desktop ? results.length - shown.length : 0;

  const clear = () => {
    setQ('');
    setElement(null);
    setTier(null);
  };

  return (
    <nav
      aria-label="Adventurers"
      className="scroll-thin sticky top-[65px] z-30 -mx-4 border-b border-[var(--line-soft)] bg-[color-mix(in_srgb,var(--bar)_94%,transparent)] px-4 backdrop-blur-md lg:top-[89px] lg:mx-0 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:border-0 lg:bg-transparent lg:px-0 lg:backdrop-blur-none"
    >
      {/* Tìm + lọc – chỉ desktop */}
      <div className="hidden lg:block">
        <div className="mb-3 flex items-baseline justify-between">
          <p className="label">Adventurers</p>
          {data && <span className="text-[11px] tabular-nums text-[var(--mute)]">{filtering ? `${results.length}/${data.length}` : data.length}</span>}
        </div>
        <div className="relative">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mute)]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && results[0]) {
                navigate(`/c/${results[0].slug}`);
              } else if (e.key === 'Escape') {
                if (q) setQ('');
                else inputRef.current?.blur();
              }
            }}
            placeholder={t('nav.search')}
            aria-label={t('nav.search')}
            className="field h-10 pl-8 pr-8 text-[13px]"
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="absolute right-1 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-[var(--mute)] hover:text-white" aria-label="Clear">
              ×
            </button>
          )}
        </div>

        {/* Lọc hệ */}
        <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label={t('filters.element')}>
          {elements.map((c) => {
            const on = element === c.element;
            return (
              <button
                key={c.element}
                type="button"
                aria-pressed={on}
                title={tt(c.element_name)}
                onClick={() => setElement(on ? null : c.element)}
                style={elementVars(c.element_color, c.element_color_light)}
                className={cn(
                  'grid h-8 w-8 place-items-center transition-[background-color,box-shadow,opacity]',
                  on ? 'bg-[color-mix(in_srgb,var(--el)_30%,var(--surface-2))] shadow-[inset_0_0_0_1px_var(--el-light)]' : element ? 'opacity-45 hover:opacity-100' : 'hover:bg-[var(--surface-2)]',
                )}
              >
                <ElementCrest element={c.element} color={c.element_color} light={c.element_color_light} size={20} />
              </button>
            );
          })}
        </div>

        {/* Lọc tier */}
        <div className="mt-1.5 flex flex-wrap gap-1" role="group" aria-label="Tier">
          {tiers.map(([tk, color]) => {
            const on = tier === tk;
            return (
              <button
                key={tk}
                type="button"
                aria-pressed={on}
                onClick={() => setTier(on ? null : tk)}
                className={cn('rounded-[2px] p-0.5 transition-opacity', on ? 'shadow-[0_0_0_1px_var(--accent)]' : tier ? 'opacity-45 hover:opacity-100' : '')}
              >
                <TierBadge tier={tk} color={color} size="sm" />
              </button>
            );
          })}
          {filtering && (
            <button type="button" onClick={clear} className="ml-auto px-1 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--accent)] hover:text-[var(--accent-light)]">
              {t('home.clearFilters')}
            </button>
          )}
        </div>
        <div className="mb-2 mt-3 h-px bg-[var(--line-soft)]" />
      </div>

      <ul className="no-scrollbar flex gap-1 overflow-x-auto py-2 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:py-0" aria-live="polite">
        {isLoading &&
          Array.from({ length: 8 }, (_, i) => (
            <li key={i}>
              <Skeleton className="h-11 w-32 lg:w-full" />
            </li>
          ))}
        {shown.map((c) => {
          const on = c.slug === active;
          return (
            <li key={c.slug} className="shrink-0" style={elementVars(c.element_color, c.element_color_light)}>
              <Link
                to={`/c/${c.slug}`}
                onMouseEnter={() => void prefetch(c.slug)}
                onFocus={() => void prefetch(c.slug)}
                aria-current={on ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-[48px] items-center gap-2.5 px-2.5 text-[13px] font-semibold no-underline transition-colors',
                  on ? 'bg-[var(--surface-2)] text-white' : 'text-[var(--ink-soft)] hover:bg-[var(--surface)] hover:text-white',
                )}
              >
                {on && <span className="absolute inset-x-2 bottom-0 h-[3px] bg-[var(--accent)] lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:h-auto lg:w-[3px]" aria-hidden />}
                <CharacterAvatar
                  slug={c.slug}
                  name={c.name}
                  element={c.element}
                  color={c.element_color}
                  light={c.element_color_light}
                  className="h-8 w-8 shrink-0 shadow-[0_0_0_1.5px_var(--el-light)]"
                />
                <span className="flex-1 whitespace-nowrap">{c.name}</span>
                <TierBadge tier={c.tier} color={c.tier_color} size="sm" className="hidden lg:inline-flex" />
              </Link>
            </li>
          );
        })}
        {desktop && !isLoading && results.length === 0 && (
          <li className="px-2.5 py-4 text-[12px] text-[var(--mute)]">{t('nav.noResults')}</li>
        )}
      </ul>

      {hidden > 0 && (
        <p className="hidden px-2.5 pb-2 pt-2 text-[11px] leading-snug text-[var(--mute)] lg:block">
          {t('rail.more', { count: hidden })}{' '}
          <Link to="/" className="font-semibold">
            {t('rail.all')}
          </Link>
        </p>
      )}
    </nav>
  );
}
