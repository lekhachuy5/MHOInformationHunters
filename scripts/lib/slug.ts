/**
 * Slug theo SPECS 6: chữ thường → bỏ " ' ’ → ký tự không phải chữ/số thành '-' → bỏ '-' đầu/cuối.
 * Bỏ dấu tiếng Việt trước (đ → d) để slug luôn là ASCII. Khớp với hàm SQL public.slugify().
 */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/["'’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
