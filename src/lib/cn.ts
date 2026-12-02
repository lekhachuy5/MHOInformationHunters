import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { CSSProperties } from 'react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Biến CSS màu hệ cho một vùng giao diện (SPECS 9.1). */
export function elementVars(color?: string | null, light?: string | null): CSSProperties {
  return {
    ['--el' as string]: color ?? '#8a7a62',
    ['--el-light' as string]: light ?? '#e8c77a',
  } as CSSProperties;
}
