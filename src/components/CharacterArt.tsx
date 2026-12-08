import { useSkins, useImage, DEFAULT_FRAMES, type Frame, type FrameVariant } from '@/lib/images';
import { cn } from '@/lib/cn';
import { ElementCrest } from './ElementCrest';

/**
 * Ảnh nhân vật dạng "key art" cho thẻ, hero, ô ghép.
 *
 * Ảnh toàn thân (portrait, thường đã tách nền, dáng đứng dọc) KHÔNG dùng object-cover – cắt kiểu đó trong
 * khung ngang chỉ thấy một mảng giữa người. Thay vào đó ảnh được "dựng khung": cao = scale × chiều cao khung,
 * căn giữa theo trục ngang (+x%), đặt đỉnh ở y% → thẻ thấy đầu tới đùi, hero thấy gần trọn người.
 * Mỗi skin có thể chỉnh khung riêng trong admin (attributes.frame); không chỉnh thì dùng DEFAULT_FRAMES.
 *
 * Chưa có ảnh → nền màu hệ + huy hiệu lớn mờ + huy hiệu rõ ở giữa.
 */
export function CharacterArt({
  slug,
  name,
  element,
  color,
  light,
  variant = 'card',
  className,
  srcOverride,
  frameOverride,
  bare = false,
}: {
  slug: string;
  name: string;
  element: string;
  color: string;
  light: string;
  variant?: FrameVariant;
  className?: string;
  /** Ảnh thay thế (vd. skin đang chọn ở hero, xem trước trong admin) */
  srcOverride?: string | null;
  /** Khung thay thế (đi kèm srcOverride) */
  frameOverride?: Partial<Frame> | null;
  /** Nền trong suốt (đã có banner phía sau) – chỉ giữ nhân vật + quầng sáng */
  bare?: boolean;
}) {
  const portrait = useImage('characters', slug, 'portrait');
  const skin = useSkins(slug)[0];
  const src = srcOverride ?? portrait;
  const frame: Frame = { ...DEFAULT_FRAMES[variant], ...(srcOverride !== undefined ? frameOverride : skin?.frame?.[variant]) };

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{
        background: bare ? undefined : `radial-gradient(80% 90% at 72% 28%, color-mix(in srgb, ${light} 42%, transparent), transparent 70%), linear-gradient(140deg, color-mix(in srgb, ${color} 85%, #130e24) 0%, color-mix(in srgb, ${color} 30%, #130e24) 55%, #130e24 100%)`,
      }}
      aria-hidden={src ? undefined : true}
    >
      {/* Vân sọc chéo rất mờ cho có chất liệu */}
      <div
        className={cn('pointer-events-none absolute inset-0 opacity-[0.06]', bare && 'hidden')}
        style={{ background: 'repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 14px)' }}
      />

      {src ? (
        <>
          {/* Quầng sáng màu hệ sau lưng nhân vật */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(${variant === 'hero' ? '34% 52%' : '42% 70%'} at calc(50% + ${frame.x}% + var(--art-shift, 0%)) ${variant === 'hero' ? '42%' : '45%'}, color-mix(in srgb, ${light} 38%, transparent), transparent 75%)`,
            }}
          />
          <img
            key={src}
            src={src}
            alt={name}
            loading={variant === 'hero' ? 'eager' : 'lazy'}
            decoding="async"
            draggable={false}
            className="pointer-events-none absolute w-auto max-w-none select-none drop-shadow-[0_18px_30px_rgba(0,0,0,.45)]"
            style={{
              height: `${frame.scale * 100}%`,
              top: `${frame.y}%`,
              left: `calc(50% + ${frame.x}% + var(--art-shift, 0%))`,
              transform: 'translateX(-50%)',
            }}
          />
        </>
      ) : (
        <>
          {/* Huy hiệu lớn mờ tràn khung */}
          <div className={cn('pointer-events-none absolute -right-[12%] -top-[18%] w-[78%] opacity-[0.16] mix-blend-screen', variant === 'avatar' && 'hidden')}>
            <ElementCrest element={element} color={color} light={light} size={400} className="h-auto w-full" />
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <ElementCrest
              element={element}
              color={color}
              light={light}
              size={variant === 'hero' ? 260 : variant === 'tile' ? 72 : variant === 'avatar' ? 34 : 96}
              className={cn('drop-shadow-[0_12px_28px_rgba(0,0,0,.55)]', variant === 'avatar' && 'h-[64%] w-[64%] drop-shadow-[0_2px_4px_rgba(0,0,0,.5)]')}
            />
          </div>
        </>
      )}
    </div>
  );
}
