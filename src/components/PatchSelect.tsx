import { usePatches } from '@/api/queries';
import { usePatch } from '@/app/PatchProvider';
import { useLang } from '@/lib/i18n';

/** Dropdown chọn patch: mặc định patch hiện tại; patch cũ → cả site hiển thị theo patch đó. */
export function PatchSelect() {
  const { t } = useLang();
  const { patch, setPatch } = usePatch();
  const { data: patches } = usePatches();
  const current = patches?.find((p) => p.status === 'published');

  return (
    <label className="relative hidden shrink-0 items-center sm:flex">
      <span className="sr-only">{t('patch.label')}</span>
      <span className="pointer-events-none absolute left-3 z-10 text-xs font-medium text-[var(--mute)]" aria-hidden>
        {t('patch.label')}
      </span>
      <select
        value={patch ?? ''}
        onChange={(e) => setPatch(e.target.value || null)}
        className="field w-auto appearance-none pl-[3.25rem] pr-8 font-semibold tabular-nums"
      >
        <option value="">
          {current ? `${current.version} (${t('patch.current')})` : t('patch.current')}
        </option>
        {patches
          ?.filter((p) => p.version !== current?.version)
          .map((p) => (
            <option key={p.id} value={p.version}>
              {p.version}
              {p.status === 'draft' ? ` (${t('patch.draft')})` : ''}
            </option>
          ))}
      </select>
      <svg viewBox="0 0 12 12" className="pointer-events-none absolute right-3 z-10 h-3 w-3 text-[var(--brass)]" aria-hidden>
        <path d="M2 4.5 6 8l4-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}
