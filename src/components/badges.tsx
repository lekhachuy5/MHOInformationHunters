import { useLang } from '@/lib/i18n';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

const TIER_FALLBACK: Record<string, string> = {
  SS: 'linear-gradient(135deg,#ffe7a6,#c9932f)',
  S: 'linear-gradient(135deg,#f1d6ff,#b77be8)',
  A: 'linear-gradient(135deg,#bfe9ff,#4fa3d9)',
  B: '#9fb0c4',
  C: '#6d7889',
};

/** Huy hiệu tier – màu lấy từ bảng tiers.color. */
export function TierBadge({ tier, color, size = 'md', className }: {
  tier: string | null | undefined;
  color?: string | null;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  if (!tier) return null;
  const dims = { sm: 'h-6 min-w-6 text-xs', md: 'h-9 min-w-9 text-base', lg: 'h-14 min-w-14 text-2xl' }[size];
  return (
    <span
      className={cn('cut cut-sm inline-flex items-center justify-center px-1.5 font-display font-black text-[#1a1208]', dims, className)}
      style={{ background: color ?? TIER_FALLBACK[tier] ?? '#6d7889' }}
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
      className={cn('chip border border-dashed border-[var(--brass)] bg-transparent text-[var(--brass-light)]', className)}
    >
      ◇ {t('build.inferred')}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: string }) {
  const style =
    rarity === 'SSR'
      ? 'bg-gradient-to-r from-[#ffe7a6] via-[#e8c77a] to-[#c9932f] text-[#1a1208]'
      : rarity === 'SR'
        ? 'bg-gradient-to-r from-[#e9d3ff] to-[#a875e0] text-[#1a0d2a]'
        : 'bg-[var(--surface-2)] text-[var(--ink-soft)]';
  return <span className={cn('cut cut-sm px-2 py-0.5 text-[11px] font-black tracking-wider', style)}>{rarity}</span>;
}

/** Ô thông số nhỏ dưới hero. */
export function StatPlate({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="plate min-w-[120px]">
      <div className="plate-inner px-3 py-2">
        <div className="label">{label}</div>
        <div className="mt-0.5 text-sm font-bold text-[var(--ink-strong)]">{children}</div>
      </div>
    </div>
  );
}
