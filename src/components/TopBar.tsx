import { Link, useLocation } from 'react-router-dom';
import { useLang } from '@/lib/i18n';
import { useAuth } from '@/app/AuthProvider';
import { usePatch } from '@/app/PatchProvider';
import { usePatches } from '@/api/queries';
import { cn } from '@/lib/cn';
import { SearchBox } from './SearchBox';
import { PatchSelect } from './PatchSelect';
import { LangToggle } from './LangToggle';

/** Logo: khiên lục giác, hai lưỡi kiếm bắt chéo – nét trắng, điểm vàng. */
export function GuildMark({ size = 36 }: { size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className="shrink-0">
      <polygon points="24,2 44,13 44,35 24,46 4,35 4,13" fill="var(--accent)" />
      <polygon points="24,6.5 40,15.5 40,32.5 24,41.5 8,32.5 8,15.5" fill="var(--bar)" />
      <path d="M14 34 32 13m0 0 2.5-1-1 2.5M34 34 16 13m0 0-2.5-1 1 2.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M12.5 31.5l4 4M35.5 31.5l-4 4" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function TopBar() {
  const { t } = useLang();
  const { isEditor } = useAuth();
  const { pathname } = useLocation();
  const { patch } = usePatch();
  const { data: patches } = usePatches();
  const version = patch ?? patches?.find((p) => p.status === 'published')?.version;

  const nav = [
    { to: '/', label: t('nav.tierList'), on: pathname === '/' || pathname.startsWith('/c/') },
    ...(version ? [{ to: `/patch/${version}`, label: t('nav.patchNotes'), on: pathname.startsWith('/patch/') }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[color-mix(in_srgb,var(--bar)_88%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-page items-center gap-3 px-3 sm:gap-5 sm:px-5">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5 no-underline" aria-label={t('nav.home')}>
          <GuildMark />
          <span className="hidden font-display text-[19px] font-extrabold uppercase leading-[0.9] text-white lg:block">
            Information
            <br />
            <span className="text-[var(--accent)]">Hunters</span>
          </span>
        </Link>

        <nav className="hidden h-full items-stretch md:flex" aria-label="Main">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              aria-current={n.on ? 'page' : undefined}
              className={cn(
                'relative flex items-center px-3.5 text-[12px] font-bold uppercase tracking-[0.12em] no-underline transition-colors',
                n.on ? 'text-white' : 'text-[var(--mute)] hover:text-white',
              )}
            >
              {n.label}
              {n.on && <span className="absolute inset-x-3.5 bottom-0 h-[3px] bg-[var(--accent)]" aria-hidden />}
            </Link>
          ))}
        </nav>

        <div className="min-w-0 flex-1">
          <div className="ml-auto max-w-sm">
            <SearchBox />
          </div>
        </div>
        <PatchSelect />
        <LangToggle />
        {isEditor && (
          <Link to="/admin" className="btn hidden px-3 sm:inline-flex">
            {t('nav.admin')}
          </Link>
        )}
      </div>
    </header>
  );
}
