import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useCharacters, usePatches } from '@/api/queries';
import { usePatch } from '@/app/PatchProvider';
import { useLang } from '@/lib/i18n';
import { GuildMark } from './TopBar';

const REMOVAL_URL = 'https://github.com/lekhachuy5/MHOInformationHunters/issues/new?template=content_removal.yml';

/** Footer nhiều cột: thương hiệu + ghi chú bản quyền, liên kết wiki, nhân vật đầu bảng, patch đang xem. */
export function Footer() {
  const { t } = useLang();
  const { patch } = usePatch();
  const { data: patches } = usePatches();
  const { data: characters } = useCharacters();
  const current = patches?.find((p) => p.status === 'published');
  const version = patch ?? current?.version;
  const viewing = patches?.find((p) => p.version === version);
  const top = characters?.slice(0, 5) ?? [];

  return (
    <footer className="bg-[var(--bar)]">
      <div className="mx-auto grid max-w-page gap-10 px-4 py-14 sm:grid-cols-2 sm:px-5 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
            <GuildMark size={32} />
            <span className="font-display text-[20px] font-extrabold uppercase leading-none text-white">
              Information <span className="text-[var(--accent)]">Hunters</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[var(--mute)]">{t('app.footer')}</p>
        </div>

        <FooterCol title={t('footer.wiki')}>
          <FooterLink to="/">{t('nav.tierList')}</FooterLink>
          {version && <FooterLink to={`/patch/${version}`}>{t('nav.patchNotes')}</FooterLink>}
        </FooterCol>

        <FooterCol title={t('footer.topTier')}>
          {top.map((c) => (
            <FooterLink key={c.slug} to={`/c/${c.slug}`}>
              {c.name}
            </FooterLink>
          ))}
        </FooterCol>

        <FooterCol title={t('footer.patch')}>
          {version && (
            <li className="text-[13px] text-[var(--ink-soft)]">
              <span className="font-display text-[28px] font-extrabold leading-none text-white">{version}</span>
              {viewing?.season && <span className="ml-2 text-[var(--mute)]">{viewing.season}</span>}
            </li>
          )}
        </FooterCol>
      </div>
      <div className="border-t border-white/[0.06]">
        <div className="mx-auto grid max-w-page gap-5 px-4 py-6 sm:px-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
          <p className="max-w-[78ch] text-[11.5px] leading-relaxed text-[var(--mute)]">{t('footer.disclaimer')}</p>
          <div className="flex flex-col gap-2 text-[12px] lg:items-end lg:text-right">
            <p className="text-[var(--mute)]">
              {t('footer.removalAsk')}{' '}
              <a
                href={REMOVAL_URL}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[var(--ink-soft)] underline decoration-[rgba(255,198,41,0.55)] underline-offset-[3px] transition-colors hover:text-[var(--accent)]"
              >
                {t('footer.removal')}
              </a>
            </p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-[var(--mute)]">© {new Date().getFullYear()} MHO Information Hunters</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="text-[13px] font-bold tracking-[0.14em] text-white">{title}</h2>
      <ul className="mt-4 space-y-2">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-[13px] text-[var(--mute)] no-underline transition-colors hover:text-[var(--accent)]">
        {children}
      </Link>
    </li>
  );
}
