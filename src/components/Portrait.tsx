import { useImage } from '@/lib/images';
import { cn } from '@/lib/cn';
import { ElementCrest } from './ElementCrest';

/** Ảnh nhân vật theo slug; chưa có ảnh → huy hiệu hệ. */
export function Portrait({ slug, name, element, variant = 'icon', size = 64, className }: {
  slug: string;
  name: string;
  element: string;
  variant?: 'portrait' | 'icon';
  size?: number;
  className?: string;
}) {
  const src = useImage('characters', slug, variant);
  if (!src) {
    return (
      <div className={cn('grid place-items-center', className)}>
        <ElementCrest element={element} size={size} label={name} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      loading="lazy"
      decoding="async"
      className={cn(variant === 'icon' ? 'object-cover' : 'object-contain', className)}
      style={variant === 'icon' ? { width: size, height: size } : undefined}
    />
  );
}
