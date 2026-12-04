/**
 * Bộ UI dùng chung cho các màn hình admin: trường nhập, ô song ngữ, ô chọn có tìm kiếm,
 * thanh lưu (kèm "Lý do thay đổi"), thông báo lỗi, cảnh báo rời trang khi chưa lưu.
 */
import { forwardRef, useEffect, useId, useMemo, useRef, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { useLang, type I18nText } from '@/lib/i18n';
import { cn } from '@/lib/cn';

/** Client không gắn kiểu bảng – admin đọc/ghi nhiều bảng động, tự khai báo kiểu kết quả. */
export const sb = supabase as unknown as SupabaseClient;

/** Chữ song ngữ ngắn gọn cho admin: a('Lưu', 'Save'). */
export function useA() {
  const { lang, tt } = useLang();
  return { lang, tt, a: (vi: string, en: string) => (lang === 'en' ? en : vi) };
}

export type I18n = { vi: string; en?: string | null };

/** Chuẩn hoá giá trị song ngữ trước khi ghi: rỗng → null (cột jsonb nullable). */
export function cleanI18n(v: I18nText | I18n | null | undefined): I18n | null {
  const vi = v?.vi?.trim() ?? '';
  const en = v?.en?.trim() ?? '';
  if (!vi && !en) return null;
  return en ? { vi: vi || en, en } : { vi };
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/["'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Thông điệp lỗi dễ hiểu từ PostgREST / RPC. */
export function errorText(err: unknown): string {
  const e = err as { code?: string; message?: string; details?: string; hint?: string } | null;
  if (!e) return '';
  if (e.code === 'PT409') {
    try {
      const d = JSON.parse(e.details ?? '{}') as { updated_by?: string };
      return `${e.message}${d.updated_by ? ` (${d.updated_by})` : ''}. Tải lại để xem bản mới trước khi lưu.`;
    } catch {
      return e.message ?? 'Xung đột khi lưu';
    }
  }
  if (e.code === '42501') return `Không đủ quyền: ${e.message ?? ''}`;
  if (e.code === '23505') return `Trùng giá trị đã có (slug/tên): ${e.details ?? e.message ?? ''}`;
  if (e.code === '23503') return `Đang được dùng ở nơi khác hoặc tham chiếu không tồn tại: ${e.details ?? e.message ?? ''}`;
  return [e.message, e.details, e.hint].filter(Boolean).join(' – ') || String(err);
}

/** Cảnh báo khi đóng tab / tải lại trang lúc còn thay đổi chưa lưu. */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onBefore = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBefore);
    return () => window.removeEventListener('beforeunload', onBefore);
  }, [dirty]);
}

// ---------------------------------------------------------------------------
// Bố cục
// ---------------------------------------------------------------------------
export function PageHeader({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="section-title">{title}</h1>
        {sub && <p className="mt-1.5 text-[13px] text-[var(--mute)]">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, actions, children, className }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn('border border-[var(--line-soft)] bg-[var(--surface)]', className)}>
      {(title || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-soft)] px-4 py-3">
          {title && <h2 className="text-[17px] text-[var(--ink-strong)]">{title}</h2>}
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { key: T; label: ReactNode; hidden?: boolean }[] }) {
  return (
    <div className="no-scrollbar mb-4 flex overflow-x-auto border-b border-[var(--line-soft)]" role="tablist">
      {items
        .filter((i) => !i.hidden)
        .map((i) => (
          <button
            key={i.key}
            type="button"
            role="tab"
            aria-selected={value === i.key}
            onClick={() => onChange(i.key)}
            className={cn(
              'relative min-h-[44px] shrink-0 whitespace-nowrap px-4 text-[12px] font-bold uppercase tracking-[0.1em] transition-colors',
              value === i.key ? 'text-white' : 'text-[var(--mute)] hover:text-white',
            )}
          >
            {i.label}
            {value === i.key && <span className="absolute inset-x-3 -bottom-px h-[3px] bg-[var(--accent)]" />}
          </button>
        ))}
    </div>
  );
}

export function Notice({ kind = 'info', children }: { kind?: 'info' | 'error' | 'success' | 'warn'; children: ReactNode }) {
  const styles = {
    info: 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--ink-soft)]',
    error: 'border-[#7a2c3a] bg-[#2a1018] text-[#ffb3c0]',
    success: 'border-[#2c6a4a] bg-[#0f2a1e] text-[#a8f0c6]',
    warn: 'border-[#7a6a2c] bg-[#2a2410] text-[#ffe3a0]',
  }[kind];
  return (
    <div className={cn('border px-3 py-2 text-[13px]', styles)} role={kind === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Trường nhập
// ---------------------------------------------------------------------------
export function Field({ label, hint, error, children, className, htmlFor }: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[12px] font-semibold text-[var(--ink-soft)]">
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-[11px] text-[var(--mute)]">{hint}</p>}
      {error && <p className="mt-1 text-[11px] text-[#ffb3c0]">{error}</p>}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement>;
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, ...rest }, ref) {
  return <input ref={ref} {...rest} className={cn('field px-3', className)} />;
});

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ className, ...rest }, ref) {
  return <textarea ref={ref} {...rest} className={cn('field h-auto min-h-[72px] resize-y px-3 py-2 leading-relaxed', className)} />;
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement>;
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ className, children, ...rest }, ref) {
  return (
    <select ref={ref} {...rest} className={cn('field px-3', className)}>
      {children}
    </select>
  );
});

export function Check({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; disabled?: boolean }) {
  return (
    <label className={cn('inline-flex min-h-[40px] cursor-pointer items-center gap-2 text-[13px] text-[var(--ink-soft)]', disabled && 'opacity-50')}>
      <input type="checkbox" className="h-4 w-4 accent-[var(--accent)]" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Ô song ngữ: tiếng Việt (bắt buộc nếu required) + tiếng Anh. */
export function I18nInput({ label, value, onChange, multiline, required, hint }: {
  label: ReactNode;
  value: I18nText | I18n | null | undefined;
  onChange: (v: I18n) => void;
  multiline?: boolean;
  required?: boolean;
  hint?: ReactNode;
}) {
  const id = useId();
  const vi = value?.vi ?? '';
  const en = value?.en ?? '';
  const C = multiline ? TextArea : Input;
  const missing = required && !vi.trim();
  return (
    <Field label={<>{label}{required && <span className="text-[var(--accent)]"> *</span>}</>} hint={hint} error={missing ? 'Cần nhập tiếng Việt' : undefined} htmlFor={`${id}-vi`}>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="relative">
          <span className="pointer-events-none absolute right-2 top-2 text-[10px] font-bold text-[var(--mute)]">VI</span>
          <C id={`${id}-vi`} value={vi} onChange={(e) => onChange({ vi: e.target.value, en })} className="pr-8" />
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute right-2 top-2 text-[10px] font-bold text-[var(--mute)]">EN</span>
          <C value={en} onChange={(e) => onChange({ vi, en: e.target.value })} className="pr-8" aria-label="English" />
        </div>
      </div>
    </Field>
  );
}

// ---------------------------------------------------------------------------
// Picker: ô chọn có tìm kiếm cho danh sách dài (vũ khí, giáp, skill…), có thể "Tạo mới"
// ---------------------------------------------------------------------------
export interface PickerOption {
  id: number;
  label: string;
  sub?: string;
}

export function Picker({ value, options, onChange, placeholder, onCreate, allowClear = true, className }: {
  value: number | null;
  options: PickerOption[];
  onChange: (id: number | null) => void;
  placeholder?: string;
  onCreate?: (text: string) => Promise<number | null>;
  allowClear?: boolean;
  className?: string;
}) {
  const { a } = useA();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.id === value) ?? null;

  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const list = useMemo(() => {
    const n = norm(q.trim());
    return (n ? options.filter((o) => norm(`${o.label} ${o.sub ?? ''}`).includes(n)) : options).slice(0, 60);
  }, [q, options]);
  const exact = options.some((o) => norm(o.label) === norm(q.trim()));

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, [open]);

  const pick = (id: number | null) => {
    onChange(id);
    setOpen(false);
    setQ('');
  };
  const create = async () => {
    if (!onCreate || !q.trim()) return;
    setBusy(true);
    try {
      const id = await onCreate(q.trim());
      if (id != null) pick(id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div ref={boxRef} className={cn('relative min-w-0', className)}>
      <input
        className="field px-3 pr-8"
        value={open ? q : (selected?.label ?? '')}
        placeholder={placeholder ?? a('Chọn…', 'Select…')}
        onFocus={() => {
          setOpen(true);
          setActive(0);
        }}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, list.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            if (list[active]) pick(list[active].id);
            else if (onCreate && q.trim()) void create();
          } else if (e.key === 'Escape') setOpen(false);
        }}
      />
      {allowClear && value != null && !open && (
        <button
          type="button"
          onClick={() => pick(null)}
          className="absolute right-1 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-[var(--mute)] hover:text-white"
          aria-label={a('Bỏ chọn', 'Clear')}
        >
          ×
        </button>
      )}
      {open && (
        <ul className="absolute left-0 right-0 top-full z-40 mt-1 max-h-72 overflow-y-auto border border-[var(--line)] bg-[var(--surface-2)] py-1 shadow-[0_16px_40px_rgba(0,0,0,.6)]">
          {list.map((o, i) => (
            <li key={o.id}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(o.id)}
                className={cn('flex w-full items-baseline gap-2 px-3 py-2 text-left text-[13px]', i === active ? 'bg-[var(--surface-3)] text-white' : 'text-[var(--ink-soft)]')}
              >
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                {o.sub && <span className="shrink-0 text-[11px] text-[var(--mute)]">{o.sub}</span>}
              </button>
            </li>
          ))}
          {list.length === 0 && !onCreate && <li className="px-3 py-2 text-[13px] text-[var(--mute)]">{a('Không có kết quả', 'No results')}</li>}
          {onCreate && q.trim() && !exact && (
            <li>
              <button
                type="button"
                disabled={busy}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => void create()}
                className="w-full border-t border-[var(--line-soft)] px-3 py-2 text-left text-[13px] font-semibold text-[var(--accent)] hover:bg-[var(--surface-3)]"
              >
                {busy ? a('Đang tạo…', 'Creating…') : `${a('Tạo mới', 'Create')} “${q.trim()}”`}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Thanh lưu dính đáy: lý do thay đổi + Huỷ / Lưu
// ---------------------------------------------------------------------------
export function SaveBar({ dirty, saving, canSave = true, error, saved, reason, onReason, onSave, onReset, extra }: {
  dirty: boolean;
  saving: boolean;
  canSave?: boolean;
  error?: string | null;
  saved?: boolean;
  reason: string;
  onReason: (v: string) => void;
  onSave: () => void;
  onReset?: () => void;
  extra?: ReactNode;
}) {
  const { a } = useA();
  useUnsavedGuard(dirty);
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 border-t border-[var(--line)] bg-[color-mix(in_srgb,var(--bar)_94%,transparent)] px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6">
      {error && (
        <div className="mb-2">
          <Notice kind="error">{error}</Notice>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Input
          value={reason}
          onChange={(e) => onReason(e.target.value)}
          placeholder={a('Lý do thay đổi (tuỳ chọn, ghi vào lịch sử)', 'Reason for change (optional, saved to history)')}
          className="h-10 min-w-[220px] flex-1"
        />
        {extra}
        {saved && !dirty && <span className="text-[12px] text-[#a8f0c6]">{a('Đã lưu', 'Saved')}</span>}
        {onReset && (
          <button type="button" className="btn" disabled={!dirty || saving} onClick={onReset}>
            {a('Huỷ thay đổi', 'Discard')}
          </button>
        )}
        <button type="button" className="btn btn-primary min-w-[120px]" disabled={!dirty || saving || !canSave} onClick={onSave}>
          {saving ? a('Đang lưu…', 'Saving…') : a('Lưu', 'Save')}
        </button>
      </div>
    </div>
  );
}

/** Bảng đơn giản: header in hoa nhỏ, dòng kẻ mảnh. */
export function Table({ head, children, className }: { head: ReactNode[]; children: ReactNode; className?: string }) {
  return (
    <div className={cn('overflow-x-auto border border-[var(--line-soft)] bg-[var(--surface)]', className)}>
      <table className="w-full text-left text-[13px]">
        <thead>
          <tr className="border-b border-[var(--line-soft)]">
            {head.map((h, i) => (
              <th key={i} className="whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--mute)]">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-[var(--line-soft)] [&>tr:last-child]:border-0 [&_td]:px-3 [&_td]:py-2">{children}</tbody>
      </table>
    </div>
  );
}

export function SmallBtn({ children, onClick, danger, disabled, title }: { children: ReactNode; onClick: () => void; danger?: boolean; disabled?: boolean; title?: string }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-[32px] items-center gap-1 px-2.5 text-[12px] font-semibold transition-colors disabled:opacity-40',
        danger ? 'text-[#ff9aac] hover:bg-[#2a1018]' : 'text-[var(--ink-soft)] hover:bg-[var(--surface-3)] hover:text-white',
      )}
    >
      {children}
    </button>
  );
}
