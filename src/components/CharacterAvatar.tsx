import { useImage, useSkins } from '@/lib/images';
import { cn } from '@/lib/cn';
import { CharacterArt } from './CharacterArt';

/**
 * Ảnh đại diện vuông của nhân vật (đội hình, danh sách nhỏ).
 * Ưu tiên: icon vuông của skin mặc định → ảnh toàn thân dựng khung "avatar" (phóng vào đầu)
 * → icon trong repo → huy hiệu hệ. Viền màu hệ do component cha quyết định.
 */
export function CharacterAvatar({ slug, name, element, color, light, className }: {
  slug: string;
  name: string;
  element: string;
  color: string;
  light: string;
  className?: string;
}) {
  const skin = useSkins(slug)[0];
  // Không có skin upload → useImage trả icon trong repo (nếu có)
  const repoIcon = useImage('characters', slug, 'icon');
  const icon = skin ? skin.icon : repoIcon;
  if (icon) {
    return <img src={icon} alt={name} loading="lazy" decoding="async" className={cn('object-cover', className)} />;
  }
  return <CharacterArt slug={slug} name={name} element={element} color={color} light={light} variant="avatar" className={className} />;
}
