import { usePatch } from '@/app/PatchProvider';
import { useLang } from '@/lib/i18n';

/** Băng cảnh báo khi đang xem patch khác patch hiện tại. */
export function PatchBanner() {
  const { t } = useLang();
  const { patch, setPatch } = usePatch();
  if (!patch) return null;
  return (
    <div className="border-b border-[color-mix(in_srgb,var(--brass)_40%,transparent)] bg-[color-mix(in_srgb,var(--brass)_14%,var(--bar))]">
      <div className="mx-auto flex max-w-page flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm">
        <span className="font-semibold text-[var(--brass-light)]">⚑ {t('patch.viewing', { version: patch })}</span>
        <button type="button" className="text-[var(--ink)] underline underline-offset-4" onClick={() => setPatch(null)}>
          {t('patch.backToCurrent')}
        </button>
      </div>
    </div>
  );
}
