import { useMemo } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { useCharacterProfile } from '@/api/queries';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { BuildSwitcher, CharacterRail, HeroBanner, TabBar, TABS, type TabKey } from './parts';
import { BuildTab, EquipTab, SkillTab, SkinsTab, TeamTab, VisageTab } from './tabs';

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
    <div style={elementVars(el?.color, el?.color_light)}>
      {/* Hero tràn viền */}
      {isLoading ? (
        <Skeleton className="h-[480px] lg:h-[520px]" />
      ) : profile ? (
        <HeroBanner profile={profile} tab={activeTab} />
      ) : null}

      <div className="mx-auto max-w-page px-4 pt-6 sm:px-5 lg:grid lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10 lg:pt-10">
        <aside>
          <CharacterRail active={slug} />
        </aside>

        <div className="min-w-0 pt-4 lg:pt-0">
          {error ? (
            <ErrorState error={error} onRetry={() => void refetch()} />
          ) : isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-12" />
              <Skeleton className="h-64" />
            </div>
          ) : !profile ? (
            <EmptyState>{t('character.notFound')}</EmptyState>
          ) : (
            <>
              <TabBar slug={slug} active={activeTab} query={query} />

              {activeTab !== 'team' && activeTab !== 'skins' && (
                <div className="mt-5">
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
                  className="mt-5"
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
                  {activeTab === 'skins' && <SkinsTab profile={profile} />}
                </motion.div>
              </AnimatePresence>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
