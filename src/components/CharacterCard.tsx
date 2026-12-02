import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { CharacterListItem } from '@/api/types';
import { usePrefetchProfile } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { RarityBadge, TierBadge } from './badges';
import { Portrait } from './Portrait';

export function CharacterCard({ c }: { c: CharacterListItem }) {
  const { tt, t } = useLang();
  const prefetch = usePrefetchProfile();
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
      whileHover={{ y: -3 }}
      style={elementVars(c.element_color, c.element_color_light)}
    >
      <Link
        to={`/c/${c.slug}`}
        onMouseEnter={() => void prefetch(c.slug)}
        onFocus={() => void prefetch(c.slug)}
        className="plate group block no-underline transition-shadow hover:[box-shadow:0_10px_30px_-12px_var(--el)]"
      >
        <div className="plate-inner relative flex gap-3 overflow-hidden p-3">
          <div
            className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-30 transition-opacity group-hover:opacity-60"
            style={{ background: 'radial-gradient(circle at 100% 50%, var(--el), transparent 70%)' }}
          />
          <div className="cut cut-sm relative grid h-[72px] w-[72px] shrink-0 place-items-center border border-[var(--line)] bg-[var(--surface-2)]">
            <Portrait slug={c.slug} name={c.name} element={c.element} size={60} className="h-full w-full" />
          </div>
          <div className="relative min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="truncate font-display text-lg font-bold uppercase text-[var(--ink-strong)] group-hover:text-[var(--el-light)]">
                {c.name}
              </h3>
              <TierBadge tier={c.tier} color={c.tier_color} size="sm" />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <RarityBadge rarity={c.rarity} />
              <span className="chip" style={{ color: 'var(--el-light)' }}>{tt(c.element_name)}</span>
              <span className="chip">{tt(c.class_name)}</span>
            </div>
            <p className="mt-1.5 truncate text-xs text-[var(--mute)]">{c.weapon_type ? tt(c.weapon_name) : t('character.allWeapons')}</p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
