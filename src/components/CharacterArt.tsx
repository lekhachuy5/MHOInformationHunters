import { useImage } from '@/lib/images';
import { cn } from '@/lib/cn';
import { ElementCrest } from './ElementCrest';

/**
 * Ảnh nhân vật dạng "key art" cho thẻ, hero, ô ghép.
 * Có ảnh portrait → ảnh đè lên nền màu hệ. Chưa có ảnh → nền màu hệ + huy hiệu lớn mờ + huy hiệu rõ ở giữa,
 * nên giao diện vẫn đầy đặn khi thư mục ảnh còn trống (IMAGES-TODO.md).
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
}: {
  slug: string;
  name: string;
  element: string;
  color: string;
  light: string;
  variant?: 'card' | 'hero' | 'tile';
  className?: string;
  /** Ảnh thay thế (vd. skin đang chọn ở hero) */
  srcOverride?: string | null;
}) {
  const portrait = useImage('characters', slug, 'portrait');
  const icon = useImage('characters', slug, 'icon');
  const src = srcOverride ?? (variant === 'hero' ? portrait : (portrait ?? icon));

  return (
    <div
      className={cn('relative overflow-hidden', className)}
      style={{
        background: `radial-gradient(80% 90% at 72% 28%, color-mix(in srgb, ${light} 42%, transparent), transparent 70%), linear-gradient(140deg, color-mix(in srgb, ${color} 85%, #130e24) 0%, color-mix(in srgb, ${color} 30%, #130e24) 55%, #130e24 100%)`,
      }}
      aria-hidden={src ? undefined : true}
    >
      {/* Vân sọc chéo rất mờ cho có chất liệu */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ background: 'repeating-linear-gradient(115deg, #fff 0 1px, transparent 1px 14px)' }}
      />
      {/* Huy hiệu lớn mờ tràn khung */}
      <div className="pointer-events-none absolute -right-[12%] -top-[18%] w-[78%] opacity-[0.16] mix-blend-screen">
        <ElementCrest element={element} color={color} light={light} size={400} className="h-auto w-full" />
      </div>

      {src ? (
        <img
          key={src}
          src={src}
          alt={name}
          loading={variant === 'hero' ? 'eager' : 'lazy'}
          decoding="async"
          className={cn(
            'absolute inset-0 h-full w-full',
            variant === 'hero' ? 'object-contain object-right-bottom' : 'object-cover object-top',
          )}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <ElementCrest
            element={element}
            color={color}
            light={light}
            size={variant === 'hero' ? 260 : variant === 'tile' ? 72 : 96}
            className="drop-shadow-[0_12px_28px_rgba(0,0,0,.55)]"
          />
        </div>
      )}
    </div>
  );
}
