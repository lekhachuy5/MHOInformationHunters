import { useLang } from '@/lib/i18n';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Skeleton cắt góc, shimmer màu đồng (SPECS 9.5). */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden />;
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { t } = useLang();
  const message = error instanceof Error ? error.message : (error as { message?: string } | null)?.message;
  return (
    <div className="plate mx-auto my-10 max-w-lg" role="alert">
      <div className="plate-inner p-6 text-center">
        <svg viewBox="0 0 24 24" className="mx-auto h-8 w-8 text-[var(--bad)]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M12 3 2 20h20z" strokeLinejoin="round" />
          <path d="M12 10v4M12 17v.5" strokeLinecap="round" />
        </svg>
        <h2 className="section-title mt-3">{t('app.loadError')}</h2>
        {message && <p className="mt-2 break-words text-sm text-[var(--mute)]">{message}</p>}
        {onRetry && (
          <button type="button" className="btn mt-5" onClick={onRetry}>
            {t('app.retry')}
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="cut flex flex-col items-center gap-3 bg-[color-mix(in_srgb,var(--surface)_60%,transparent)] px-6 py-10 text-center shadow-[inset_0_0_0_1px_var(--line)]">
      <svg viewBox="0 0 48 48" className="h-10 w-10 text-[var(--line)]" aria-hidden>
        <polygon points="24,3 43,14 43,34 24,45 5,34 5,14" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
      <p className="max-w-sm text-sm text-[var(--mute)]">{children}</p>
    </div>
  );
}
