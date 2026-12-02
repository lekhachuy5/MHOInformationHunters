import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import type { CharacterListItem } from '@/api/types';
import { usePrefetchProfile } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { useImage } from '@/lib/images';
import { ElementCrest } from './ElementCrest';

/**
 * Cờ hiệu Guild cho nhân vật đầu bảng: thanh treo bằng đồng, vải nhuộm màu hệ,
 * huy hiệu ở giữa, đáy xẻ chữ V. Dùng ở hero trang chủ.
 */
export function GuildStandard({ c, index }: { c: CharacterListItem; index: number }) {
  const { tt, t } = useLang();
  const reduce = useReducedMotion();
  const prefetch = usePrefetchProfile();
  const icon = useImage('characters', c.slug, 'icon');

  return (
    <motion.div
      className="relative min-w-[148px] max-w-[220px] flex-1 shrink-0 px-2"
      style={elementVars(c.element_color, c.element_color_light)}
      initial={reduce ? false : { y: -40, opacity: 0, rotate: index % 2 ? 2 : -2 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 140, damping: 14, delay: reduce ? 0 : 0.25 + index * 0.09 }}
      whileHover={reduce ? undefined : { y: 6 }}
    >
      {/* Thanh treo */}
      <div className="relative z-10 mx-auto h-3 w-[calc(100%+16px)] -translate-x-2 rounded-[2px] bg-gradient-to-b from-[#f0d491] via-[#c9a25a] to-[#6e4f1d] shadow-[0_3px_6px_rgba(0,0,0,.6)]">
        <span className="absolute -left-1 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 bg-[#c9a25a]" />
        <span className="absolute -right-1 top-1/2 h-4 w-4 -translate-y-1/2 rotate-45 bg-[#c9a25a]" />
      </div>

      <Link
        to={`/c/${c.slug}`}
        onMouseEnter={() => void prefetch(c.slug)}
        onFocus={() => void prefetch(c.slug)}
        className="group relative -mt-1 block no-underline"
        aria-label={`${c.name} – Tier ${c.tier ?? ''}`}
      >
        {/* Viền đồng */}
        <div className="banner-notch bg-gradient-to-b from-[#c9a25a] via-[#5a4423] to-[#c9a25a] p-[2px]">
          <div
            className="banner-notch relative flex h-[268px] flex-col items-center overflow-hidden px-3 pb-10 pt-5 text-center"
            style={{
              background:
                'linear-gradient(180deg, color-mix(in srgb, var(--el) 70%, #120d09) 0%, color-mix(in srgb, var(--el) 28%, #120d09) 45%, #120d09 100%)',
            }}
          >
            {/* Hoa văn dệt */}
            <div
              className="pointer-events-none absolute inset-0 opacity-25 mix-blend-overlay"
              style={{ background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.12) 0 1px, transparent 1px 7px)' }}
            />
            {/* Ánh sáng sau huy hiệu */}
            <div
              className="pointer-events-none absolute left-1/2 top-12 h-40 w-40 -translate-x-1/2 rounded-full opacity-60 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
              style={{ background: 'var(--el-light)' }}
            />

            <span className="relative font-display text-[11px] font-bold tracking-[0.3em] text-[var(--ink-strong)] opacity-80">
              {c.rarity}
            </span>

            <div className="relative mt-3 grid h-[96px] w-[96px] place-items-center">
              {icon ? (
                <img src={icon} alt="" className="hex h-[92px] w-[80px] object-cover" />
              ) : (
                <ElementCrest element={c.element} color={c.element_color} light={c.element_color_light} size={92} />
              )}
            </div>

            <h3 className="relative mt-4 font-display text-[17px] font-black uppercase leading-tight text-[var(--ink-strong)] [text-shadow:0_2px_8px_rgba(0,0,0,.8)]">
              {c.name}
            </h3>
            <p className="relative mt-1.5 text-[12px] leading-snug text-[var(--ink-soft)]">
              {tt(c.class_name)}
              <br />
              <span className="text-[var(--mute)]">{c.weapon_type ? tt(c.weapon_name) : t('character.allWeapons')}</span>
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
