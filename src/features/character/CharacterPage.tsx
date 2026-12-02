import { useMemo } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useCharacterProfile } from '@/api/queries';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { BuildSwitcher, CharacterRail, HeroBanner, TabBar, TABS, type TabKey } from './parts';
import { BuildTab, EquipTab, SkillTab, TeamTab, VisageTab } from './tabs';

/** /#/c/:slug/:tab? – tab ∈ build | skill | team | equip | visage; ?b=<build-slug> chọn build. */
export function CharacterPage() {
  const { slug = '', tab } = useParams();
  const [params, setParams] = useSearchParams();
  const { t } = useLang();
  const { data: profile, isLoading, error, refetch } = useCharacterProfile(slug);

  const activeTab: TabKey = (TABS as readonly string[]).includes(tab ?? '') ? (tab as TabKey) : 'build';
  const builds = useMemo(() => profile?.builds ?? [], [profile]);
  const buildSlug = params.get('b');
  const buildIndex = Math.max(0, builds.findIndex((b) => b.slug === buildSlug));
  const build = builds[buildIndex];
  const query = params.toString() ? `?${params.toString()}` : '';

  if (tab && activeTab !== tab) return <Navigate to={`/c/${slug}`} replace />;

  const el = profile?.character.element;

  return (
    <div className="mx-auto max-w-page px-4 pt-4 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-6 lg:pt-6" style={elementVars(el?.color, el?.color_light)}>
      <aside>
        <CharacterRail active={slug} />
      </aside>

      <div className="min-w-0 pt-4 lg:pt-0">
        {error ? (
          <ErrorState error={error} onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-[320px]" />
            <Skeleton className="h-12" />
            <Skeleton className="h-64" />
          </div>
        ) : !profile ? (
          <EmptyState>{t('character.notFound')}</EmptyState>
        ) : (
          <>
            <HeroBanner profile={profile} />

            <div className="mt-4 flex items-center justify-between text-sm">
              {profile.prev ? (
                <Link to={`/c/${profile.prev}/${activeTab}`} className="no-underline">← {t('character.prev')}</Link>
              ) : <span />}
              {profile.next && (
                <Link to={`/c/${profile.next}/${activeTab}`} className="no-underline">{t('character.next')} →</Link>
              )}
            </div>

            <div className="mt-3">
              <TabBar slug={slug} active={activeTab} query={query} />
            </div>

            {activeTab !== 'team' && (
              <div className="mt-4">
                <BuildSwitcher
                  builds={builds}
                  active={buildIndex}
                  onChange={(i) => {
                    const next = new URLSearchParams(params);
                    const b = builds[i];
                    if (i === 0 || !b) next.delete('b');
                    else next.set('b', b.slug);
                    setParams(next, { replace: true });
                  }}
                />
              </div>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTab}-${build?.id ?? 0}`}
                className="mt-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                role="tabpanel"
              >
                {activeTab === 'build' && <BuildTab profile={profile} build={build} />}
                {activeTab === 'skill' && <SkillTab profile={profile} build={build} />}
                {activeTab === 'team' && <TeamTab slug={slug} />}
                {activeTab === 'equip' && <EquipTab profile={profile} build={build} />}
                {activeTab === 'visage' && <VisageTab build={build} />}
              </motion.div>
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}
