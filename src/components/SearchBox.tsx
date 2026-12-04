import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacters } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { cn, elementVars } from '@/lib/cn';
import { ElementCrest } from './ElementCrest';
import { TierBadge } from './badges';

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

/** Ô tìm ở top bar: "/" để focus, Enter mở kết quả đầu (SPECS 7.1). */
export function SearchBox() {
  const { t, tt } = useLang();
  const navigate = useNavigate();
  const { data } = useCharacters();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => {
    const n = normalize(q.trim());
    if (!n || !data) return [];
    return data
      .filter((c) => normalize(`${c.name} ${tt(c.element_name)} ${tt(c.class_name)} ${tt(c.weapon_name)}`).includes(n))
      .slice(0, 8);
  }, [q, data, tt]);

  const go = (slug: string) => {
    navigate(`/c/${slug}`);
    setQ('');
    setOpen(false);
    inputRef.current?.blur();
  };

  const showList = open && q.trim().length > 0;

  return (
    <div className="relative max-w-md">
      <svg
        viewBox="0 0 24 24"
        className="pointer-events-none absolute left-3 top-1/2 z-10 h-[18px] w-[18px] -translate-y-1/2 text-[var(--mute)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden
      >
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m15.5 15.5 5 5" />
      </svg>
      <input
        ref={inputRef}
        type="search"
        value={q}
        placeholder={t('nav.search')}
        aria-label={t('nav.search')}
        aria-expanded={showList}
        aria-controls="search-results"
        role="combobox"
        title={t('nav.searchHint')}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => {
          setOpen(true);
          setFocused(true);
        }}
        onBlur={() => {
          setFocused(false);
          setTimeout(() => setOpen(false), 120);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[active]) go(results[active].slug);
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, results.length - 1));
          }
          if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          }
          if (e.key === 'Escape') inputRef.current?.blur();
        }}
        className="field pl-10 pr-10"
      />
      {!focused && !q && (
        <span className="kbd pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 sm:inline-grid" aria-hidden>
          /
        </span>
      )}

      {showList && (
        <div className="plate absolute left-0 right-0 top-[52px] z-50 shadow-[0_18px_40px_-12px_rgba(0,0,0,.8)]">
          <div className="plate-inner py-1.5">
            {results.length === 0 ? (
              <p className="px-4 py-3 text-sm text-[var(--mute)]">{t('nav.noResults')}</p>
            ) : (
              <ul id="search-results" role="listbox">
                {results.map((c, i) => (
                  <li key={c.slug} role="option" aria-selected={i === active} style={elementVars(c.element_color, c.element_color_light)}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(c.slug)}
                      className={cn(
                        'relative flex min-h-[48px] w-full items-center gap-3 px-3 text-left text-sm transition-colors',
                        i === active ? 'bg-[var(--surface-3)] text-[var(--ink-strong)]' : 'text-[var(--ink-soft)]',
                      )}
                    >
                      {i === active && <span className="absolute inset-y-2 left-0 w-[3px] bg-[var(--el-light)]" />}
                      <ElementCrest element={c.element} color={c.element_color} light={c.element_color_light} size={26} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{c.name}</span>
                        <span className="block truncate text-xs text-[var(--mute)]">
                          {tt(c.element_name)} / {tt(c.class_name)}
                        </span>
                      </span>
                      <TierBadge tier={c.tier} color={c.tier_color} size="sm" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
