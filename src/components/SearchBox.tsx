import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCharacters } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

const normalize = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');

/** Ô tìm ở top bar: "/" để focus, Enter mở kết quả đầu (SPECS 7.1). */
export function SearchBox() {
  const { t, tt } = useLang();
  const navigate = useNavigate();
  const { data } = useCharacters();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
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

  return (
    <div className="relative max-w-md">
      <input
        ref={inputRef}
        type="search"
        value={q}
        placeholder={t('nav.search')}
        aria-label={t('nav.search')}
        title={t('nav.searchHint')}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[active]) go(results[active].slug);
          if (e.key === 'ArrowDown') setActive((i) => Math.min(i + 1, results.length - 1));
          if (e.key === 'ArrowUp') setActive((i) => Math.max(i - 1, 0));
          if (e.key === 'Escape') inputRef.current?.blur();
        }}
        className="cut cut-sm h-11 w-full border border-[var(--line)] bg-[var(--surface)] px-3 text-sm text-[var(--ink)] placeholder:text-[var(--mute)] focus:border-[var(--brass)] focus:outline-none"
      />
      {open && results.length > 0 && (
        <ul className="plate absolute left-0 right-0 top-12 z-50" role="listbox">
          <div className="plate-inner py-1">
            {results.map((c, i) => (
              <li key={c.slug} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(c.slug)}
                  className={cn(
                    'flex min-h-[44px] w-full items-center gap-3 px-3 text-left text-sm',
                    i === active ? 'bg-[var(--surface-2)] text-[var(--ink-strong)]' : 'text-[var(--ink-soft)]',
                  )}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rotate-45" style={{ background: c.element_color }} />
                  <span className="flex-1 font-semibold">{c.name}</span>
                  <span className="text-xs text-[var(--mute)]">{c.tier}</span>
                </button>
              </li>
            ))}
          </div>
        </ul>
      )}
    </div>
  );
}
