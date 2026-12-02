import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import type { CharacterListItem } from '@/api/types';
import { usePrefetchProfile } from '@/api/queries';
import { useLang } from '@/lib/i18n';
import { elementVars } from '@/lib/cn';
import { Portrait } from './Portrait';

/** Thẻ Guild Card: cột huy hiệu được chiếu sáng bằng màu hệ + tên + class/vũ khí. */
export function CharacterCard({ c }: { c: CharacterListItem }) {
  const { tt, t } = useLang();
  const prefetch = usePrefetchProfile();
  return (
    <motion.div variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }} style={elementVars(c.element_color, c.element_color_light)}>
      <Link
        to={`/c/${c.slug}`}
        onMouseEnter={() => void prefetch(c.slug)}
        onFocus={() => void prefetch(c.slug)}
        className="cut group relative flex h-full overflow-hidden border border-[var(--line)] bg-[var(--surface)] no-underline transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--brass)]"
      >
        {/* Cột huy hiệu */}
        <div
          className="relative grid w-[92px] shrink-0 place-items-center"
          style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--el) 55%, #120d09), #120d09 80%)' }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: 'radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--el-light) 45%, transparent), transparent 65%)' }}
          />
          <Portrait slug={c.slug} name={c.name} element={c.element} size={64} className="relative h-[72px] w-[72px]" />
          <span className="absolute inset-y-0 right-0 w-px bg-gradient-to-b from-transparent via-[var(--el-light)] to-transparent opacity-60" />
        </div>

        {/* Nội dung */}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-3.5">
          <div className="flex items-baseline gap-2">
            <h3 className="truncate font-display text-[19px] font-bold uppercase leading-none text-[var(--ink-strong)]">{c.name}</h3>
            <span className={c.rarity === 'SSR' ? 'text-[11px] font-black text-[#f0d491]' : 'text-[11px] font-black text-[#c9a2ff]'}>
              {c.rarity}
            </span>
          </div>
          <p className="truncate text-[13px] text-[var(--ink-soft)]">
            <span style={{ color: 'var(--el-light)' }}>{tt(c.element_name)}</span>
            <span className="mx-1.5 text-[var(--line)]">/</span>
            {tt(c.class_name)}
          </p>
          <p className="truncate text-[12px] text-[var(--mute)]">{c.weapon_type ? tt(c.weapon_name) : t('character.allWeapons')}</p>
        </div>
      </Link>
    </motion.div>
  );
}
