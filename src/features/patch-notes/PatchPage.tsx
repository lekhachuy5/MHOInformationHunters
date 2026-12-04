import { Link, useParams } from 'react-router-dom';
import { usePatchChanges } from '@/api/queries';
import { TierBadge } from '@/components/badges';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang } from '@/lib/i18n';

/** /#/patch/:version – tóm tắt thay đổi của một patch (SPECS 7.3). */
export function PatchPage() {
  const { version } = useParams();
  const { t, tt } = useLang();
  const { data, isLoading, error, refetch } = usePatchChanges(version);

  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (isLoading) return <div className="mx-auto max-w-page px-4 py-8"><Skeleton className="h-64" /></div>;
  if (!data) return <div className="mx-auto max-w-page px-4 py-8"><EmptyState>{t('app.notFound')}</EmptyState></div>;

  const nothing = !data.tiers.length && !data.builds.length && !data.teams.length;

  return (
    <div className="mx-auto max-w-page px-4 py-10 sm:px-5">
      <div className="flex flex-wrap items-center gap-2">
        {data.patch.season && <span className="chip">{data.patch.season}</span>}
        {data.patch.status === 'draft' && <span className="chip text-[var(--brass-light)]">{t('patch.draft')}</span>}
        {data.previous && <span className="text-sm text-[var(--mute)]">{t('patch.previous', { version: data.previous })}</span>}
      </div>
      <h1 className="text-metal mt-3 font-display text-[44px] font-extrabold leading-[0.95] sm:text-[60px]">{t('patch.changes', { version: data.patch.version })}</h1>
      {data.patch.title && <p className="mt-3 max-w-[62ch] text-lg text-[var(--ink-soft)]">{tt(data.patch.title)}</p>}
      {data.patch.notes && (
        <div className="plate mt-6"><div className="plate-inner whitespace-pre-line p-5 text-[var(--ink-soft)]">{tt(data.patch.notes)}</div></div>
      )}

      {nothing && <div className="mt-6"><EmptyState>{t('patch.nothing')}</EmptyState></div>}

      {data.tiers.length > 0 && (
        <section className="mt-8">
          <h2 className="section-title mb-3">{t('patch.tierChanges')}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.tiers.map((x) => (
              <li key={x.slug}>
                <Link to={`/c/${x.slug}`} className="plate block no-underline">
                  <div className="plate-inner flex items-center gap-3 p-3">
                    <span className="flex-1 font-semibold text-[var(--ink-strong)]">{x.name}</span>
                    {x.from && <TierBadge tier={x.from} size="sm" />}
                    <span className={x.direction === 'up' ? 'text-[var(--good)]' : x.direction === 'down' ? 'text-[var(--bad)]' : 'text-[var(--brass-light)]'}>
                      {x.direction === 'up' ? '▲' : x.direction === 'down' ? '▼' : '✦'}
                    </span>
                    <TierBadge tier={x.to} size="sm" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.builds.length > 0 && (
        <section className="mt-8">
          <h2 className="section-title mb-3">{t('patch.buildChanges')}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.builds.map((b) => (
              <li key={`${b.character}-${b.slug}`}>
                <Link to={`/c/${b.character}/build?b=${b.slug}`} className="plate block no-underline">
                  <div className="plate-inner flex items-center gap-3 p-3">
                    <span className="font-semibold text-[var(--ink-strong)]">{b.character_name}</span>
                    <span className="flex-1 text-sm text-[var(--ink-soft)]">{tt(b.name)}</span>
                    <span className="chip">{b.is_new ? t('patch.new') : t('patch.updated')}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.teams.length > 0 && (
        <section className="mt-8">
          <h2 className="section-title mb-3">{t('patch.teamChanges')}</h2>
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.teams.map((x) => (
              <li key={x.slug} className="plate">
                <div className="plate-inner flex items-center gap-3 p-3">
                  <span className="h-2.5 w-2.5 rotate-45" style={{ background: x.element.color }} />
                  <span className="flex-1 font-semibold text-[var(--ink-strong)]">{tt(x.name)}</span>
                  <span className="chip">{x.is_new ? t('patch.new') : t('patch.updated')}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
