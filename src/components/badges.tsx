import { useLang } from '@/lib/i18n';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export const TIER_FALLBACK: Record<string, string> = {
  SS: 'linear-gradient(135deg,#ffe7a6,#c9932f)',
  S: 'linear-gradient(135deg,#f1d6ff,#b77be8)',
  A: 'linear-gradient(135deg,#bfe9ff,#4fa3d9)',
  B: '#9fb0c4',
  C: '#6d7889',
};

export function tierFill(tier: string | null | undefined, color?: string | null) {
  return color ?? (tier ? TIER_FALLBACK[tier] : undefined) ?? '#6d7889';
}

/** Huy hiệu tier – miếng kim loại cắt góc, tô bằng màu tier (bảng tiers.color), có gờ sáng/tối. */
export function TierBadge({ tier, color, size = 'md', className }: {
  tier: string | null | undefined;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  if (!tier) return null;
  const dims = {
    sm: 'h-6 min-w-[24px] px-1 text-[13px]',
    md: 'h-9 min-w-[36px] px-1.5 text-lg',
    lg: 'h-14 min-w-[56px] px-2 text-[30px]',
  }[size];
  return (
    <span
      className={cn(
        'cut cut-sm inline-flex shrink-0 items-center justify-center font-display font-extrabold leading-none text-[#1a1208]',
        'shadow-[inset_0_1px_0_rgba(255,255,255,.55),inset_0_-2px_0_rgba(0,0,0,.28)]',
        dims,
        className,
      )}
      style={{ background: tierFill(tier, color) }}
      aria-label={`Tier ${tier}`}
    >
      {tier}
    </span>
  );
}

/** Badge "Suy luận" cho dữ liệu chưa có nguồn chính thức (is_inferred). */
export function InferredBadge({ className }: { className?: string }) {
  const { t } = useLang();
  return (
    <span
      title={t('build.inferredHint')}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-[3px] px-2 py-0.5 text-xs font-semibold leading-5 text-[var(--brass-light)]',
        'shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--brass)_55%,transparent)] [background:repeating-linear-gradient(-45deg,transparent_0_5px,rgba(201,162,90,.08)_5px_10px)]',
        className,
      )}
    >
      <svg viewBox="0 0 10 10" className="h-2.5 w-2.5" aria-hidden>
        <path d="M5 .8 9.2 5 5 9.2.8 5z" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
      {t('build.inferred')}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: string }) {
  const style =
    rarity === 'SSR'
      ? 'bg-[image:var(--metal)] text-[#1a1208]'
      : rarity === 'SR'
        ? 'bg-[linear-gradient(180deg,#e6d2ff,#9d6fd6)] text-[#1a0d2a]'
        : 'bg-[var(--surface-3)] text-[var(--ink-soft)]';
  return (
    <span
      className={cn(
        'cut cut-sm inline-flex h-6 items-center px-2 text-[12px] font-extrabold tracking-wide',
        'shadow-[inset_0_1px_0_rgba(255,255,255,.45),inset_0_-1px_0_rgba(0,0,0,.3)]',
        style,
      )}
    >
      {rarity}
    </span>
  );
}

/** Thông số dưới hero: nhãn nhỏ + giá trị, ngăn bằng vạch đồng bên trái. */
export function StatPlate({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-[120px] border-l-2 border-[color-mix(in_srgb,var(--brass)_55%,transparent)] py-0.5 pl-3">
      <div className="label">{label}</div>
      <div className="mt-1 text-[15px] font-semibold leading-snug text-[var(--ink-strong)]">{children}</div>
    </div>
  );
}
