import { useLang, type Lang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

/** Nút VI | EN – đổi ngôn ngữ không reload, lưu localStorage 'mho-lang'. */
export function LangToggle() {
  const { lang, setLang } = useLang();
  const opts: Lang[] = ['vi', 'en'];
  return (
    <div
      className="cut cut-sm flex h-11 shrink-0 gap-0.5 bg-[color-mix(in_srgb,var(--surface)_70%,black)] p-1 shadow-[inset_0_0_0_1px_var(--line)]"
      role="group"
      aria-label="Language"
    >
      {opts.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          lang={l}
          className={cn(
            'cut cut-sm min-w-[38px] px-2 text-xs font-bold transition-colors',
            lang === l
              ? 'bg-[image:var(--metal)] text-[#1a1208] shadow-[inset_0_1px_0_rgba(255,255,255,.5)]'
              : 'text-[var(--mute)] hover:text-[var(--ink)]',
          )}
        >
          {l === 'vi' ? 'VI' : 'EN'}
        </button>
      ))}
    </div>
  );
}
