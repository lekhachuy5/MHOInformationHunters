import { useId } from 'react';
import { cn } from '@/lib/cn';

/** Biểu tượng hệ dạng huy hiệu lục giác – dùng làm fallback khi chưa có ảnh. */
const GLYPHS: Record<string, string> = {
  fire: 'M32 10c4 8 12 12 12 22a12 12 0 0 1-24 0c0-6 3-9 6-12 0 5 2 8 5 8-2-6 1-12 1-18z',
  water: 'M32 10c7 10 13 17 13 25a13 13 0 0 1-26 0c0-8 6-15 13-25z',
  thunder: 'M36 8 20 36h10l-4 20 18-30H34l2-18z',
  ice: 'M32 8v48M12 20l40 24M12 44l40-24M32 8l-5 5m5-5 5 5M32 56l-5-5m5 5 5-5',
  dragon: 'M18 50c2-14 8-24 22-30-4 6-4 10-2 14 4-4 8-6 12-6-6 6-8 14-8 22-4-6-10-8-24 0z',
  all: 'M32 9l6 15 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1z',
};

const STROKE_ONLY = new Set(['ice']);

interface Props {
  element: string;
  color?: string;
  light?: string;
  size?: number;
  className?: string;
  label?: string;
}

export function ElementCrest({ element, color = 'var(--el)', light = 'var(--el-light)', size = 48, className, label }: Props) {
  const d = GLYPHS[element] ?? GLYPHS.all!;
  const stroke = STROKE_ONLY.has(element);
  // id gradient phải duy nhất: trùng id thì trình duyệt có thể lấy gradient nằm trong phần tử bị ẩn → hình trống.
  const gid = `crest-${element}-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <polygon points="32,2 60,17 60,47 32,62 4,47 4,17" fill="var(--surface-2)" stroke="var(--brass)" strokeWidth="2" />
      <polygon points="32,7 55,20 55,44 32,57 9,44 9,20" fill="none" stroke={color} strokeOpacity=".55" strokeWidth="1.5" />
      <path
        d={d}
        fill={stroke ? 'none' : `url(#${gid})`}
        stroke={stroke ? `url(#${gid})` : 'none'}
        strokeWidth={stroke ? 4 : 0}
        strokeLinecap="round"
      />
    </svg>
  );
}
