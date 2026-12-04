import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useTeamsFor } from '@/api/queries';
import type { Build, BuildArmorSlot, BuildVisageSlot, CharacterProfile, KitEntry, Team } from '@/api/types';
import { ElementCrest } from '@/components/ElementCrest';
import { InferredBadge, TierBadge } from '@/components/badges';
import { EmptyState, ErrorState, Skeleton } from '@/components/feedback';
import { SkillRow } from '@/components/SkillBar';
import { useImage } from '@/lib/images';
import { useLang } from '@/lib/i18n';
import { cn, elementVars } from '@/lib/cn';
import { SectionTitle } from './parts';

const list = { hidden: {}, show: { transition: { staggerChildren: 0.055 } } };
const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } };

function Card({ children, className, lit = false }: { children: ReactNode; className?: string; lit?: boolean }) {
  return (
    <motion.div variants={item} className={cn('plate', lit && 'plate-el', className)}>
      <div className="plate-inner p-4 sm:p-6">{children}</div>
    </motion.div>
  );
}

// ===========================================================================
// Tab Build
// ===========================================================================
export function BuildTab({ profile, build }: { profile: CharacterProfile; build: Build | undefined }) {
  const { t, tt } = useLang();
  if (!build) return <EmptyState>{t('build.noBuild')}</EmptyState>;
  return (
    <motion.div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" variants={list} initial="hidden" animate="show">
      <Card className="lg:col-span-2" lit>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-1 font-display text-[32px] font-bold leading-none text-[var(--ink-strong)]">{tt(build.name)}</h2>
          <span className="chip">{build.target === 'radiant' ? t('build.radiant') : t('build.normal')}</span>
          {build.is_inferred && <InferredBadge />}
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 sm:gap-8">
          <div className="border-l-2 border-[color-mix(in_srgb,var(--el-light)_60%,transparent)] pl-4">
            <div className="text-[13px] font-semibold text-[var(--el-light)]">{t('build.whenToUse')}</div>
            <p className="mt-1 text-[var(--ink-soft)]">{tt(build.when_to_use)}</p>
          </div>
          <div className="border-l-2 border-[color-mix(in_srgb,var(--brass)_55%,transparent)] pl-4">
            <div className="text-[13px] font-semibold text-[var(--brass-light)]">{t('build.why')}</div>
            <p className="mt-1 text-[var(--ink-soft)]">{tt(build.rationale)}</p>
          </div>
        </div>
        {build.source && (
          <p className="mt-5 border-t border-[var(--line-soft)] pt-3 text-xs text-[var(--mute)]">
            {t('build.source')}:{' '}
            {build.source.url ? (
              <a href={build.source.url} target="_blank" rel="noreferrer">{build.source.title}</a>
            ) : (
              build.source.title
            )}
          </p>
        )}
      </Card>

      <Card>
        <SectionTitle>{t('build.weapon')}</SectionTitle>
        <WeaponCard build={build} />
      </Card>

      <Card>
        <SectionTitle>{t('build.skills')}</SectionTitle>
        <ul>
          {build.skills.map((s) => (
            <SkillRow key={s.slug} skill={s} />
          ))}
        </ul>
      </Card>

      <Card>
        <SectionTitle>{t('build.buddy')}</SectionTitle>
        {profile.buddies.length === 0 ? (
          <p className="text-[var(--ink-soft)]">{tt(profile.character.attributes.buddy_note)}</p>
        ) : (
          <ul className="space-y-3">
            {profile.buddies.map((b) => (
              <li key={b.slug} className="flex items-start gap-3">
                <BuddyThumb slug={b.slug} name={b.name} />
                <TierBadge tier={b.tier} size="sm" />
                <div>
                  <div className="font-semibold text-[var(--ink-strong)]">
                    {b.name}
                    {b.note && <span className="ml-2 text-xs font-normal text-[var(--mute)]">({tt(b.note)})</span>}
                  </div>
                  {b.effect && <p className="text-sm text-[var(--ink-soft)]">{tt(b.effect)}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {profile.character.insight_note && (
        <Card>
          <SectionTitle>{t('build.insight')}</SectionTitle>
          <p className="text-[var(--ink-soft)]">{tt(profile.character.insight_note)}</p>
        </Card>
      )}
    </motion.div>
  );
}

export function WeaponCard({ build }: { build: Build }) {
  const { t, tt } = useLang();
  const w = build.weapon;
  const img = useImage('weapons', w?.slug);
  if (!w) {
    return (
      <div className="flex items-center gap-3">
        <ElementCrest element={build.element?.slug ?? 'all'} size={56} />
        <div>
          <div className="font-semibold text-[var(--ink-strong)]">{tt(build.weapon_label)}</div>
          {build.is_inferred && <InferredBadge className="mt-1" />}
        </div>
      </div>
    );
  }
  const stats: [string, string][] = [];
  if (w.attack != null) stats.push(['ATK', String(w.attack)]);
  if (w.element_value != null) stats.push([tt(w.element?.name) || 'ELE', String(w.element_value)]);
  if (w.affinity != null) stats.push(['Affinity', `${w.affinity > 0 ? '+' : ''}${w.affinity}%`]);
  if (w.sharpness) stats.push(['Sharpness', w.sharpness]);
  return (
    <div style={w.element ? elementVars(w.element.color, w.element.color_light) : undefined}>
      <div className="flex items-center gap-3">
        <div className="cut cut-sm grid h-16 w-16 shrink-0 place-items-center border border-[var(--line)] bg-[var(--surface-2)]">
          {img ? <img src={img} alt={w.name} className="h-14 w-14 object-contain" loading="lazy" /> : <ElementCrest element={w.element?.slug ?? 'all'} size={48} />}
        </div>
        <div className="min-w-0">
          <div className="font-display text-[24px] font-bold leading-none text-[var(--ink-strong)]">{w.name}</div>
          <div className="text-xs text-[var(--mute)]">
            {tt(w.type.name)}
            {w.rank && `, ${t('equip.rank')} ${w.rank}`}
          </div>
        </div>
      </div>
      {stats.length > 0 && (
        <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stats.map(([k, v]) => (
            <div key={k} className="cut cut-sm bg-[var(--surface-2)] px-3 py-2 shadow-[inset_0_1px_0_rgba(255,236,200,.05)]">
              <dt className="label">{k}</dt>
              <dd className={cn('mt-0.5 text-lg font-bold leading-tight tabular-nums', v.startsWith('-') ? 'text-[var(--bad)]' : 'text-[var(--ink-strong)]')}>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {w.attributes.ammo && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {w.attributes.ammo.map((a) => (
            <span key={a} className="chip">{a}</span>
          ))}
        </div>
      )}
      {build.attributes.weapon_alt && (
        <p className="mt-3 text-sm text-[var(--mute)]">
          {t('build.alt')}: {tt(build.attributes.weapon_alt)}
        </p>
      )}
    </div>
  );
}

// ===========================================================================
// Tab Skill
// ===========================================================================
export function SkillTab({ profile, build }: { profile: CharacterProfile; build: Build | undefined }) {
  const { t } = useLang();
  return (
    <motion.div className="grid gap-4" variants={list} initial="hidden" animate="show">
      <SectionTitle>{t('skill.kit')}</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-2">
        {profile.kit.map((k, i) => (
          <KitCard key={i} entry={k} />
        ))}
      </div>
      {build && build.skills.length > 0 && (
        <Card>
          <SectionTitle>{t('skill.equipped')}</SectionTitle>
          <ul>
            {build.skills.map((s) => (
              <SkillRow key={s.slug} skill={s} showDescription />
            ))}
          </ul>
        </Card>
      )}
    </motion.div>
  );
}

export function KitCard({ entry }: { entry: KitEntry }) {
  const { t, tt } = useLang();
  const kindLabel = t(`skill.kinds.${entry.kind}`, { defaultValue: entry.kind });
  return (
    <motion.div variants={item} className="plate">
      <div className="plate-inner p-4">
        <div className="flex items-center gap-2">
          <span className={cn('chip text-[11px]', entry.kind === 'ultimate' && 'text-[var(--el-light)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--el-light)_55%,transparent)]')}>
            {kindLabel}
          </span>
        </div>
        <h3 className="mt-3 font-display text-[22px] font-bold text-[var(--brass-light)]">{tt(entry.title)}</h3>
        <p className="mt-1 text-[15px] leading-relaxed text-[var(--ink-soft)]">{tt(entry.body)}</p>
      </div>
    </motion.div>
  );
}

// ===========================================================================
// Tab Team
// ===========================================================================
export function TeamTab({ slug }: { slug: string }) {
  const { t } = useLang();
  const { data, isLoading, error, refetch } = useTeamsFor(slug);
  if (error) return <ErrorState error={error} onRetry={() => void refetch()} />;
  if (isLoading) return <Skeleton className="h-64" />;
  if (!data?.length) return <EmptyState>{t('team.none')}</EmptyState>;
  return (
    <motion.div className="grid gap-4" variants={list} initial="hidden" animate="show">
      {data.map((team) => (
        <TeamCard key={team.id} team={team} highlight={slug} />
      ))}
    </motion.div>
  );
}

export function TeamCard({ team, highlight }: { team: Team; highlight?: string }) {
  const { t, tt } = useLang();
  return (
    <motion.div variants={item} className="plate" style={elementVars(team.element.color, team.element.color_light)}>
      <div className="plate-inner p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="h-3 w-3 rotate-45" style={{ background: 'var(--el)' }} />
          <h3 className="font-display text-[26px] font-bold leading-none text-[var(--ink-strong)]">{tt(team.name)}</h3>
          {team.is_f2p && <span className="chip text-[var(--brass-light)]">{t('team.f2p')}</span>}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {team.members.map((m) => (
            <TeamSlot key={m.slot} member={m} highlight={highlight} />
          ))}
        </div>
        {team.note && <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-soft)]">{tt(team.note)}</p>}
        {team.swaps && (
          <p className="mt-2 text-sm text-[var(--mute)]">
            <span className="label mr-2">{t('team.swaps')}</span>
            {tt(team.swaps)}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export function TeamSlot({ member, highlight }: { member: Team['members'][number]; highlight?: string }) {
  const { t } = useLang();
  const c = member.character;
  if (!c) {
    return (
      <div className="cut cut-sm grid min-h-[96px] place-items-center border border-dashed border-[var(--line)] p-2 text-center text-xs text-[var(--mute)]">
        {t('team.free')}
      </div>
    );
  }
  return (
    <Link
      to={`/c/${c.slug}/team`}
      className={cn(
        'cut cut-sm relative flex min-h-[96px] flex-col items-center justify-center gap-1 border p-2 text-center no-underline transition-colors',
        c.slug === highlight ? 'border-[var(--el)] bg-[var(--surface-2)]' : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--brass)]',
      )}
      style={elementVars(c.element.color, c.element.color_light)}
    >
      {member.is_main && (
        <span className="cut cut-sm absolute left-1 top-1 bg-[var(--brass)] px-1.5 text-[10px] font-black text-[#1a1208]">
          {t('team.main')}
        </span>
      )}
      <ElementCrest element={c.element.slug} size={36} />
      <span className="text-sm font-bold text-[var(--ink-strong)]">{c.name}</span>
      <span className="text-[11px] text-[var(--mute)]">{c.class}</span>
    </Link>
  );
}

// ===========================================================================
// Tab Equip
// ===========================================================================
export function EquipTab({ profile, build }: { profile: CharacterProfile; build: Build | undefined }) {
  const { t, tt } = useLang();
  return (
    <motion.div className="grid gap-4" variants={list} initial="hidden" animate="show">
      {build && (
        <Card>
          <SectionTitle>{t('build.weapon')}</SectionTitle>
          <WeaponCard build={build} />
        </Card>
      )}
      {build && (
        <Card>
          <SectionTitle>{t('equip.armor')}</SectionTitle>
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-5">
            {build.armor.map((a) => (
              <ArmorSlot key={a.slot} slot={a} />
            ))}
          </div>
        </Card>
      )}
      {profile.character.equip_note && (
        <Card>
          <SectionTitle>{t('equip.note')}</SectionTitle>
          <p className="text-[15px] leading-relaxed text-[var(--ink-soft)]">{tt(profile.character.equip_note)}</p>
        </Card>
      )}
    </motion.div>
  );
}

export function ArmorSlot({ slot }: { slot: BuildArmorSlot }) {
  const { t, tt } = useLang();
  const img = useImage('armor', slot.piece?.slug);
  return (
    <div className={cn('cut cut-sm flex min-h-[110px] flex-col gap-2 border p-3', slot.piece ? 'border-[var(--line)] bg-[var(--surface-2)]' : 'border-dashed border-[var(--line-soft)]')}>
      <span className="label">{tt(slot.slot_name)}</span>
      {slot.piece ? (
        <div className="flex items-center gap-2">
          {img && <img src={img} alt="" className="h-10 w-10 object-contain" loading="lazy" />}
          <div>
            <div className="text-sm font-semibold leading-tight text-[var(--ink-strong)]">{slot.piece.name}</div>
            {slot.piece.set_name && <div className="text-[11px] text-[var(--mute)]">{slot.piece.set_name}</div>}
          </div>
        </div>
      ) : (
        <span className="text-sm text-[var(--mute)]">{t('equip.empty')}</span>
      )}
    </div>
  );
}

// ===========================================================================
// Tab Visage
// ===========================================================================
export function VisageTab({ build }: { build: Build | undefined }) {
  const { t } = useLang();
  if (!build) return <EmptyState>{t('build.noBuild')}</EmptyState>;
  return (
    <motion.div className="grid gap-4 sm:grid-cols-3" variants={list} initial="hidden" animate="show">
      {build.visages.map((v) => (
        <VisageSocket key={v.slot} slot={v} />
      ))}
    </motion.div>
  );
}

export function VisageSocket({ slot }: { slot: BuildVisageSlot }) {
  const { t, tt } = useLang();
  const img = useImage('visages', slot.visage?.slug);
  return (
    <motion.div variants={item} className="plate">
      <div className="plate-inner flex flex-col items-center gap-3 p-5 text-center">
        <span className="label">{t(`visage.${slot.slot}`, { defaultValue: tt(slot.slot_name) })}</span>
        <div
          className={cn('hex grid h-28 w-24 place-items-center', slot.visage && 'animate-socket')}
          style={{
            background: slot.visage
              ? 'linear-gradient(160deg, var(--el-light), var(--el) 60%, var(--surface-2))'
              : 'var(--line-soft)',
          }}
        >
          <div className="hex grid h-[104px] w-[88px] place-items-center bg-[var(--surface-2)]">
            {img ? (
              <img src={img} alt="" className="h-16 w-16 object-contain" loading="lazy" />
            ) : (
              <span className="font-display text-2xl font-black text-[var(--el-light)]">{slot.visage ? slot.visage.name.charAt(0) : '–'}</span>
            )}
          </div>
        </div>
        <div className="min-h-[2.5rem]">
          <div className="font-semibold text-[var(--ink-strong)]">{slot.visage?.name ?? t('visage.empty')}</div>
          {slot.visage?.note && <p className="mt-1 text-xs text-[var(--mute)]">{tt(slot.visage.note)}</p>}
        </div>
        {slot.visage && slot.is_inferred && <InferredBadge />}
      </div>
    </motion.div>
  );
}

function BuddyThumb({ slug, name }: { slug: string; name: string }) {
  const img = useImage('buddies', slug);
  if (!img) return null;
  return <img src={img} alt={name} loading="lazy" className="h-12 w-12 shrink-0 object-cover" />;
}
