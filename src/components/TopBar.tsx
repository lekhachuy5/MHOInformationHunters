import { Link } from 'react-router-dom';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/app/AuthProvider';
import { SearchBox } from './SearchBox';
import { PatchSelect } from './PatchSelect';
import { LangToggle } from './LangToggle';

export function TopBar() {
  const { t } = useLang();
  const { isEditor } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--bar)_94%,transparent)] backdrop-blur">
      <div className="mx-auto flex h-16 max-w-page items-center gap-3 px-3 sm:px-5">
        <Link to="/" className="flex shrink-0 items-center gap-2 no-underline" aria-label={t('nav.home')}>
          <span className="cut cut-sm grid h-9 w-9 place-items-center border border-[var(--brass)] bg-[var(--surface)] font-display text-lg font-black text-[var(--brass-light)]">
            H
          </span>
          <span className="hidden font-display text-sm font-black uppercase leading-tight tracking-[0.12em] text-[var(--ink-strong)] lg:block">
            MHO<br />
            <span className="text-[var(--brass)]">Information Hunters</span>
          </span>
        </Link>
        <div className="min-w-0 flex-1">
          <SearchBox />
        </div>
        <PatchSelect />
        <LangToggle />
        {isEditor && (
          <Link to="/admin" className="btn hidden px-3 no-underline sm:inline-flex">
            {t('nav.admin')}
          </Link>
        )}
      </div>
    </header>
  );
}
