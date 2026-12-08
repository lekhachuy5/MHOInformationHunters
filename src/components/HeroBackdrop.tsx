import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Banner } from '@/lib/images';
import { cn } from '@/lib/cn';

/**
 * Banner nền phía sau nhân vật ở hero: ảnh tĩnh, ảnh động (GIF / WebP động) hoặc video ngắn lặp.
 * Video luôn tắt tiếng, tự chạy, lặp; người dùng bật "giảm chuyển động" → dừng ở khung đầu.
 * Phủ một lớp tối (banner.dim) + chút màu hệ để chữ và nhân vật vẫn nổi.
 */
export const DEFAULT_DIM = 20;
export const DEFAULT_FADE = 45;

export function HeroBackdrop({ banner, color, className }: { banner: Banner; color: string; className?: string }) {
  const reduce = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const position = `${banner.x ?? 50}% ${banner.y ?? 50}%`;

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reduce) v.pause();
    else void v.play().catch(() => undefined);
  }, [reduce, banner.url]);

  return (
    <div className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)} aria-hidden>
      {banner.type === 'video' ? (
        <video
          ref={video}
          key={banner.url}
          src={banner.url}
          muted
          loop
          playsInline
          autoPlay={!reduce}
          preload="auto"
          className="h-full w-full object-cover"
          style={{ objectPosition: position }}
        />
      ) : (
        <img key={banner.url} src={banner.url} alt="" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: position }} />
      )}
      {/* Phủ tối + ám màu hệ */}
      <div className="absolute inset-0" style={{ background: `rgba(10, 6, 24, ${(banner.dim ?? DEFAULT_DIM) / 100})` }} />
      <div className="absolute inset-0 mix-blend-color opacity-25" style={{ background: color }} />
    </div>
  );
}

/**
 * Lớp tối để chữ ở hero đọc được.
 * - Không banner: phủ đậm bên trái như cũ (nền chỉ là màu hệ).
 * - Có banner: chỉ phủ nhẹ vùng chữ (banner.fade), tắt dần trước giữa khung để banner vẫn thấy rõ;
 *   đáy luôn hoà vào nền trang.
 */
export function HeroScrim({ banner }: { banner: Banner | null }) {
  if (!banner) {
    return (
      <>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--bg)_0%,color-mix(in_srgb,var(--bg)_90%,transparent)_34%,transparent_72%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,var(--bg)_0%,transparent_50%)]" />
      </>
    );
  }
  const f = Math.max(0, Math.min(90, banner.fade ?? DEFAULT_FADE));
  const mix = (p: number) => `color-mix(in srgb, var(--bg) ${Math.round(p)}%, transparent)`;
  return (
    <>
      <div className="absolute inset-0" style={{ background: `linear-gradient(90deg, ${mix(f)} 0%, ${mix(f * 0.6)} 22%, ${mix(f * 0.2)} 40%, transparent 55%)` }} />
      <div className="absolute inset-0" style={{ background: `linear-gradient(0deg, var(--bg) 0%, ${mix(55)} 10%, transparent 32%)` }} />
    </>
  );
}
