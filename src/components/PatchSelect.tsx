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
    <label className="relative hidden items-center sm:flex">
      <span className="sr-only">{t('patch.label')}</span>
      <select
        value={patch ?? ''}
        onChange={(e) => setPatch(e.target.value || null)}
        className="cut cut-sm h-11 appearance-none border border-[var(--line)] bg-[var(--surface)] pl-3 pr-8 text-sm font-semibold text-[var(--ink)] focus:border-[var(--brass)] focus:outline-none"
      >
        <option value="">
          {current ? `${current.version} (${t('patch.current')})` : t('patch.current')}
        </option>
        {patches
          ?.filter((p) => p.version !== current?.version)
          .map((p) => (
            <option key={p.id} value={p.version}>
              {p.version}
              {p.status === 'draft' ? ` · ${t('patch.draft')}` : ''}
            </option>
          ))}
      </select>
      <span className="pointer-events-none absolute right-3 text-[10px] text-[var(--brass)]">▼</span>
    </label>
  );
}
