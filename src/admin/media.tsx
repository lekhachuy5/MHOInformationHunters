/**
 * Upload ảnh lên Supabase Storage (bucket "media").
 * Ảnh được nén ngay trong trình duyệt trước khi gửi (giống `npm run images`):
 *  - portrait: giữ tỉ lệ, cạnh dài ≤ 1600px, WebP q0.82
 *  - square:   cắt vuông giữa ảnh, 320px, WebP q0.85 (icon, vũ khí, giáp, visage, buddy)
 *  - banner:   giữ tỉ lệ, rộng ≤ 2400px / cao ≤ 1600px, WebP q0.82
 * Ảnh động (GIF, WebP động, APNG) và video (MP4, WebM) được tải lên NGUYÊN BẢN – nén lại bằng canvas sẽ mất chuyển động.
 * Tên file có dấu thời gian → đổi ảnh không bị CDN giữ bản cũ.
 */
import { useRef, useState, type DragEvent } from 'react';
import { MEDIA_BUCKET, mediaUrl } from '@/lib/images';
import { cn } from '@/lib/cn';
import { errorText, sb, slugify, useA } from './ui';

export type ImageMode = 'portrait' | 'square' | 'banner';
export type MediaKind = 'static' | 'animated' | 'video';

const MB = 1024 * 1024;
const LIMITS = { animated: 8 * MB, video: 20 * MB };

/** Nhận biết file động: GIF, WebP có cờ ANIM, PNG có chunk acTL (APNG); video theo MIME. */
export async function detectKind(file: File): Promise<MediaKind> {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type === 'image/gif') return 'animated';
  const head = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer());
  const ascii = (i: number, n: number) => String.fromCharCode(...head.slice(i, i + n));
  if (ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP' && ascii(12, 4) === 'VP8X') return (head[20]! & 0x02) !== 0 ? 'animated' : 'static';
  if (head[0] === 0x89 && ascii(1, 3) === 'PNG') {
    for (let i = 8; i < head.length - 8; i++) {
      if (head[i] === 0x61 && ascii(i, 4) === 'acTL') return 'animated';
      if (head[i] === 0x49 && ascii(i, 4) === 'IDAT') break;
    }
  }
  return 'static';
}

async function encode(canvas: HTMLCanvasElement, quality: number): Promise<{ blob: Blob; type: string }> {
  const webp = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/webp', quality));
  if (webp && webp.type === 'image/webp') return { blob: webp, type: 'image/webp' };
  const png = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!png) throw new Error('Trình duyệt không xử lý được ảnh này');
  return { blob: png, type: 'image/png' };
}

export async function processImage(file: File, mode: ImageMode): Promise<{ blob: Blob; type: string; width: number; height: number }> {
  if (!file.type.startsWith('image/')) throw new Error('File không phải ảnh');
  if (file.size > 25 * 1024 * 1024) throw new Error('Ảnh gốc quá lớn (tối đa 25 MB)');
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Không tạo được canvas');
  if (mode === 'banner') {
    const scale = Math.min(1, 2400 / bitmap.width, 1600 / bitmap.height);
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } else if (mode === 'portrait') {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  } else {
    const side = Math.min(bitmap.width, bitmap.height);
    const size = Math.min(320, side);
    canvas.width = size;
    canvas.height = size;
    ctx.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  }
  bitmap.close();
  const { blob, type } = await encode(canvas, mode === 'square' ? 0.85 : 0.82);
  return { blob, type, width: canvas.width, height: canvas.height };
}

const EXT: Record<string, string> = { 'image/webp': 'webp', 'image/png': 'png', 'image/apng': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'video/mp4': 'mp4', 'video/webm': 'webm' };

/**
 * Tải một file lên bucket media. Ảnh tĩnh → nén theo mode; ảnh động / video → giữ nguyên (nếu được phép).
 * Trả đường dẫn trong bucket và loại file.
 */
export async function uploadMedia(
  file: File,
  folder: string,
  name: string,
  mode: ImageMode,
  opts: { allowAnimated?: boolean; allowVideo?: boolean } = {},
): Promise<{ path: string; kind: MediaKind }> {
  const kind = await detectKind(file);
  let blob: Blob = file;
  let type = file.type;
  if (kind === 'video') {
    if (!opts.allowVideo) throw new Error('Ô này không nhận video');
    if (!['video/mp4', 'video/webm'].includes(type)) throw new Error('Video phải là MP4 hoặc WebM');
    if (file.size > LIMITS.video) throw new Error('Video tối đa 20 MB – nên cắt còn 5–10 giây lặp');
  } else if (kind === 'animated' && opts.allowAnimated) {
    if (file.size > LIMITS.animated) throw new Error('Ảnh động tối đa 8 MB – thử WebP động hoặc video MP4 (nhẹ hơn GIF nhiều)');
    if (type === 'image/png') type = 'image/apng';
  } else {
    // Ảnh tĩnh (hoặc ảnh động ở ô không nhận ảnh động → lấy khung đầu)
    const out = await processImage(file, mode);
    blob = out.blob;
    type = out.type;
  }
  const path = `${folder}/${slugify(name) || 'image'}-${Date.now().toString(36)}.${EXT[type] ?? 'bin'}`;
  const { error } = await sb.storage.from(MEDIA_BUCKET).upload(path, blob, { contentType: type, cacheControl: '31536000', upsert: false });
  if (error) {
    if (/bucket not found/i.test(error.message)) throw new Error('Chưa có bucket "media" – chạy migration 0009 (npx supabase db push).');
    if (/mime type|not supported/i.test(error.message)) throw new Error('Bucket chưa nhận loại file này – chạy migration 0011 (npx supabase db push).');
    throw error;
  }
  return { path, kind };
}

export async function uploadImage(file: File, folder: string, name: string, mode: ImageMode, allowAnimated = false): Promise<string> {
  return (await uploadMedia(file, folder, name, mode, { allowAnimated })).path;
}


/** Xoá file cũ (không chặn nếu lỗi – file mồ côi chỉ tốn dung lượng). */
export async function removeImage(path: string | null | undefined) {
  if (!path || /^https?:\/\//.test(path)) return;
  await sb.storage.from(MEDIA_BUCKET).remove([path]);
}

export function ImageUpload({ value, onChange, folder, name, mode = 'square', label, hint, disabled, allowAnimated = false }: {
  value: string | null;
  onChange: (path: string | null) => void;
  folder: string;
  /** Dùng làm tên file (thường là slug / tên mục) */
  name: string;
  mode?: ImageMode;
  label?: string;
  hint?: string;
  disabled?: boolean;
  /** Nhận GIF / WebP động / APNG và giữ nguyên chuyển động */
  allowAnimated?: boolean;
}) {
  const { a } = useA();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const url = mediaUrl(value);

  const handle = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setErr(null);
    try {
      onChange(await uploadImage(file, folder, name, mode, allowAnimated));
    } catch (e) {
      setErr(errorText(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setOver(false);
    if (!disabled) void handle(e.dataTransfer.files[0]);
  };

  return (
    <div className="min-w-0">
      {label && <span className="mb-1.5 block text-[12px] font-semibold text-[var(--ink-soft)]">{label}</span>}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          'flex items-center gap-3 border border-dashed p-2 transition-colors',
          over ? 'border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_8%,transparent)]' : 'border-[var(--line)]',
        )}
      >
        <div className={cn('grid shrink-0 place-items-center overflow-hidden bg-[var(--surface-2)]', mode === 'portrait' ? 'h-28 w-20' : 'h-20 w-20')}>
          {url ? (
            <img src={url} alt="" className={cn('h-full w-full', mode === 'portrait' ? 'object-contain' : 'object-cover')} />
          ) : (
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-[var(--line)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <rect x="3" y="4" width="18" height="16" />
              <path d="m3 16 5-5 4 4 3-3 6 6" />
              <circle cx="15.5" cy="8.5" r="1.5" />
            </svg>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn min-h-[36px] px-3" disabled={busy || disabled} onClick={() => input.current?.click()}>
              {busy ? a('Đang tải lên…', 'Uploading…') : url ? a('Đổi ảnh', 'Replace') : a('Chọn ảnh', 'Choose image')}
            </button>
            {url && (
              <button type="button" className="min-h-[36px] px-2 text-[12px] font-semibold text-[#ff9aac] hover:underline disabled:opacity-40" disabled={busy || disabled} onClick={() => onChange(null)}>
                {a('Gỡ ảnh', 'Remove')}
              </button>
            )}
          </div>
          <p className="mt-1 text-[11px] text-[var(--mute)]">
            {hint ??
              (mode === 'portrait'
                ? a('Kéo thả hoặc chọn ảnh. Tự nén WebP, cạnh dài ≤ 1600px. Nên dùng ảnh đã tách nền.', 'Drop or choose. Auto WebP, long side ≤ 1600px. Transparent background works best.')
                : a('Kéo thả hoặc chọn ảnh. Tự cắt vuông 320px, nén WebP.', 'Drop or choose. Auto square crop 320px, WebP.'))}
            {allowAnimated && ` ${a('Ảnh động (GIF, WebP động, APNG ≤ 8 MB) được giữ nguyên chuyển động.', 'Animated images (GIF, animated WebP, APNG ≤ 8 MB) keep their motion.')}`}
          </p>
          {err && <p className="mt-1 text-[11px] text-[#ffb3c0]">{err}</p>}
        </div>
        <input ref={input} type="file" accept={allowAnimated ? 'image/png,image/jpeg,image/webp,image/gif' : 'image/png,image/jpeg,image/webp'} className="hidden" onChange={(e) => void handle(e.target.files?.[0])} />
      </div>
    </div>
  );
}

/** Ảnh nhỏ trong bảng danh sách. */
export function Thumb({ path, className }: { path: string | null | undefined; className?: string }) {
  const url = mediaUrl(path);
  if (!url) return <span className={cn('inline-block h-9 w-9 bg-[var(--surface-2)]', className)} />;
  return <img src={url} alt="" loading="lazy" className={cn('h-9 w-9 object-cover', className)} />;
}
