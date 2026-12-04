import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { CharacterListItem } from '@/api/types';
import { usePrefetchProfile } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { CharacterArt } from './CharacterArt';
import { TierBadge } from './badges';

/**
 * Thẻ kiểu cửa hàng game: ảnh key art phía trên, tên in hoa + tier bên phải (vị trí "giá"),
 * hệ / class / vũ khí bên dưới. Hover: ảnh phóng nhẹ, mép dưới ảnh sáng màu hệ.
 */
export function CharacterCard({ c }: { c: CharacterListItem }) {
  const { tt, t } = useLang();
  const prefetch = usePrefetchProfile();
  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}
      style={elementVars(c.element_color, c.element_color_light)}
    >
      <Link
        to={`/c/${c.slug}`}
        onMouseEnter={() => void prefetch(c.slug)}
        onFocus={() => void prefetch(c.slug)}
        className="group block h-full bg-[var(--surface)] no-underline transition-colors hover:bg-[var(--surface-2)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden">
          <CharacterArt
            slug={c.slug}
            name={c.name}
            element={c.element}
            color={c.element_color}
            light={c.element_color_light}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.06]"
          />
          <span className="absolute left-0 top-3 tag-outline bg-black/35 backdrop-blur-sm">{c.rarity}</span>
          <span
            className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 bg-[var(--el-light)] transition-transform duration-300 group-hover:scale-x-100"
            aria-hidden
          />
        </div>
        <div className="flex items-start gap-2 px-3 pb-3 pt-2.5 sm:gap-3 sm:px-4 sm:pb-4 sm:pt-3">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[18px] leading-none text-white sm:text-[22px]">{c.name}</h3>
            <p className="mt-1.5 truncate text-[12px] leading-snug text-[var(--ink-soft)] sm:text-[13px]">
              <span className="font-semibold" style={{ color: 'var(--el-light)' }}>
                {tt(c.element_name)}
              </span>
              <span className="mx-1.5 text-[var(--line)]" aria-hidden>
                /
              </span>
              {tt(c.class_name)}
            </p>
            <p className="truncate text-[12px] leading-snug text-[var(--mute)]">
              {c.weapon_type ? tt(c.weapon_name) : t('character.allWeapons')}
            </p>
          </div>
          <TierBadge tier={c.tier} color={c.tier_color} size="md" className="h-8 min-w-[32px] text-base sm:h-9 sm:min-w-[36px] sm:text-lg" />
        </div>
      </Link>
    </motion.div>
  );
}
