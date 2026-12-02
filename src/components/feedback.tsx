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
        <h2 className="section-title text-xl">{t('app.loadError')}</h2>
        {message && <p className="mt-2 break-words text-sm text-[var(--mute)]">{message}</p>}
        {onRetry && (
          <button type="button" className="btn mt-4" onClick={onRetry}>
            {t('app.retry')}
          </button>
        )}
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="cut border border-dashed border-[var(--line)] p-6 text-center text-sm text-[var(--mute)]">{children}</p>;
}
