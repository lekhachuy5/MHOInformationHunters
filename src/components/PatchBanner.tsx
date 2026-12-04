import { usePatch } from '@/app/PatchProvider';
import { useLang } from '@/lib/i18n';

/** Băng cảnh báo khi đang xem patch khác patch hiện tại. */
export function PatchBanner() {
  const { t } = useLang();
  const { patch, setPatch } = usePatch();
  if (!patch) return null;
  return (
    <div
      className="border-b border-[color-mix(in_srgb,var(--brass)_40%,transparent)]"
      style={{
        background:
          'repeating-linear-gradient(-45deg, color-mix(in srgb, var(--brass) 14%, var(--bar)) 0 12px, color-mix(in srgb, var(--brass) 9%, var(--bar)) 12px 24px)',
      }}
      role="status"
    >
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
        <span className="flex items-center gap-2 font-semibold text-[var(--brass-light)]">
          <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
            <path d="M3 15V1.5M3 2h9l-2 3 2 3H3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
          {t('patch.viewing', { version: patch })}
        </span>
        <button type="button" className="font-semibold text-[var(--ink)] underline underline-offset-4 hover:text-[var(--ink-strong)]" onClick={() => setPatch(null)}>
          {t('patch.backToCurrent')}
        </button>
      </div>
    </div>
  );
}
