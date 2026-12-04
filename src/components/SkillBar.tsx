import { motion, useReducedMotion } from 'motion/react';
import type { BuildSkill } from '@/api/types';
import { useLang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

/** Thanh segment skill: 18×12px skewX(-18deg); bật = gradient hệ + glow (SPECS 9.3). */
export function SkillBar({ level, max }: { level: number | null; max: number }) {
  const reduce = useReducedMotion();
  const on = level ?? 0;
  return (
    <div className="flex gap-[3px] sm:gap-1" aria-label={`Lv ${level ?? '?'} / ${max}`} role="img">
      {Array.from({ length: max }, (_, i) => (
        <motion.span
          key={i}
          initial={reduce ? false : { opacity: 0, scaleY: 0.3 }}
          animate={{ opacity: 1, scaleY: 1 }}
          transition={{ delay: reduce ? 0 : i * 0.06, duration: 0.25 }}
          className={cn('block h-3 w-[13px] -skew-x-[18deg] sm:w-[18px]', i < on ? '' : 'bg-[var(--line-soft)]')}
          style={
            i < on
              ? { background: 'linear-gradient(180deg, var(--el-light), var(--el))', boxShadow: '0 0 8px -1px var(--el)' }
              : undefined
          }
        />
      ))}
    </div>
  );
}

export function SkillRow({ skill, showDescription = false }: { skill: BuildSkill; showDescription?: boolean }) {
  const { t, tt } = useLang();
  return (
    <li className="border-b border-[var(--line-soft)] py-2.5 last:border-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold leading-snug text-[var(--ink-strong)]">
          {skill.is_core && <span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[var(--el-light)]" title="Core" />}
          {skill.name}
        </span>
        {skill.is_set_skill ? (
          <span className="chip text-[var(--brass-light)]">{t('build.set')}</span>
        ) : (
          <span className="flex items-center gap-2">
            <SkillBar level={skill.level} max={skill.max_level} />
            <span className="w-8 text-right text-xs font-bold tabular-nums text-[var(--mute)]">
              {skill.level != null ? `Lv${skill.level}` : '–'}
            </span>
          </span>
        )}
      </div>
      {showDescription && skill.description && (
        <p className="mt-1 text-sm text-[var(--ink-soft)]">{tt(skill.description)}</p>
      )}
    </li>
  );
}
