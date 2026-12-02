import { useLang, type Lang } from '@/lib/i18n';
import { cn } from '@/lib/cn';

/** Nút VI | EN – đổi ngôn ngữ không reload, lưu localStorage 'mho-lang'. */
export function LangToggle() {
  const { lang, setLang } = useLang();
  const opts: Lang[] = ['vi', 'en'];
  return (
    <div className="cut cut-sm flex h-11 shrink-0 border border-[var(--line)] bg-[var(--surface)] p-0.5" role="group" aria-label="Language">
      {opts.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            'cut cut-sm min-w-[40px] px-2 text-xs font-black uppercase tracking-widest transition-colors',
            lang === l ? 'bg-[var(--brass)] text-[#1a1208]' : 'text-[var(--mute)] hover:text-[var(--ink)]',
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
