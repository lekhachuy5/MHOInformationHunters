/**
 * Ảnh theo slug. Hai nguồn, ưu tiên theo thứ tự:
 *  1. Ảnh upload trong admin (Supabase Storage, bucket "media") – RPC list_media() trả đường dẫn.
 *     Nhân vật: skin mặc định là ảnh chính; các skin khác hiện ở hero trang nhân vật.
 *  2. Ảnh tĩnh trong repo (SPECS 11) – manifest do `npm run images` sinh: public/images/manifest.json.
 * Không có ảnh → null → component dùng ElementCrest/glyph.
 */
import { useQuery } from '@tanstack/react-query';
import type { SupabaseClient } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { I18nText } from '@/lib/i18n';

export type ImageKind = 'characters' | 'weapons' | 'armor' | 'visages' | 'buddies';

export interface ImageManifest {
  characters: Record<string, string[]>;
  weapons: string[];
  armor: string[];
  visages: string[];
  buddies: string[];
}

/** Khung dựng ảnh toàn thân: cao = scale × khung, tâm ngang = 50% + x%, đỉnh ảnh ở y% chiều cao khung. */
export interface Frame {
  scale: number;
  x: number;
  y: number;
}
export type FrameVariant = 'card' | 'hero' | 'tile' | 'avatar';
export const DEFAULT_FRAMES: Record<FrameVariant, Frame> = {
  card: { scale: 1.75, x: 0, y: -4 },
  tile: { scale: 1.75, x: 0, y: -4 },
  hero: { scale: 1.12, x: 0, y: -6 },
  /** Ô vuông nhỏ (đội hình…): phóng to vào phần đầu */
  avatar: { scale: 3, x: 0, y: -36 },
};

export interface Skin {
  slug: string;
  name: I18nText;
  /** URL đầy đủ */
  image: string;
  icon: string | null;
  is_default: boolean;
  obtain_note: I18nText;
  /** Chỉnh khung riêng của skin (admin → Skin → Căn khung) */
  frame?: Partial<Record<FrameVariant, Partial<Frame>>> | null;
}

/** Banner nền ở hero nhân vật (ảnh tĩnh, ảnh động hoặc video ngắn). */
export interface Banner {
  /** URL đầy đủ */
  url: string;
  type: 'image' | 'video';
  /** Điểm lấy nét khi cắt khung (object-position), 0–100 */
  x?: number;
  y?: number;
  /** Độ tối phủ lên (0–80) để chữ dễ đọc */
  dim?: number;
  /** Độ phủ tối phía bên trái (sau chữ), 0–90. Mặc định 45. */
  fade?: number;
}

export interface MediaIndex {
  skins: Record<string, Skin[]>;
  banners: Record<string, Banner>;
  weapons: Record<string, string>;
  armor: Record<string, string>;
  visages: Record<string, string>;
  buddies: Record<string, string>;
}

const EMPTY: ImageManifest = { characters: {}, weapons: [], armor: [], visages: [], buddies: [] };
const EMPTY_MEDIA: MediaIndex = { skins: {}, banners: {}, weapons: {}, armor: {}, visages: {}, buddies: {} };
const BASE = `${import.meta.env.BASE_URL}images`;
export const MEDIA_BUCKET = 'media';

/** URL công khai của một file trong bucket media. */
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function useImageManifest() {
  return useQuery({
    queryKey: ['image-manifest'],
    staleTime: Infinity,
    queryFn: async (): Promise<ImageManifest> => {
      try {
        const res = await fetch(`${BASE}/manifest.json`);
        if (!res.ok) return EMPTY;
        return { ...EMPTY, ...((await res.json()) as Partial<ImageManifest>) };
      } catch {
        return EMPTY;
      }
    },
  });
}

type RawSkin = Omit<Skin, 'image' | 'icon'> & { image: string; icon: string | null };

/** Chỉ mục ảnh upload. Lỗi (vd. chưa chạy migration 0009) → rỗng, site dùng ảnh tĩnh. */
export function useMediaIndex() {
  return useQuery({
    queryKey: ['media-index'],
    staleTime: 5 * 60 * 1000,
    enabled: isSupabaseConfigured,
    queryFn: async (): Promise<MediaIndex> => {
      // list_media có từ migration 0009 – gọi không kèm kiểu để không phụ thuộc src/types/db.ts
      const { data, error } = await (supabase as unknown as SupabaseClient).rpc('list_media');
      if (error || !data) return EMPTY_MEDIA;
      const raw = { ...EMPTY_MEDIA, ...(data as Partial<Record<keyof MediaIndex, unknown>>) } as unknown as {
        skins: Record<string, RawSkin[]>;
        banners: Record<string, Omit<Banner, 'url'> & { path: string }>;
      } & Omit<MediaIndex, 'skins' | 'banners'>;
      const map = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, mediaUrl(v)!]));
      return {
        skins: Object.fromEntries(
          Object.entries(raw.skins ?? {}).map(([slug, list]) => [
            slug,
            list.map((s) => ({ ...s, image: mediaUrl(s.image)!, icon: mediaUrl(s.icon) })),
          ]),
        ),
        banners: Object.fromEntries(
          Object.entries(raw.banners ?? {}).map(([slug, b]) => [slug, { ...b, url: mediaUrl(b.path)!, type: b.type === 'video' ? 'video' : 'image' } as Banner]),
        ),
        weapons: map(raw.weapons ?? {}),
        armor: map(raw.armor ?? {}),
        visages: map(raw.visages ?? {}),
        buddies: map(raw.buddies ?? {}),
      };
    },
  });
}

export function imageUrl(
  manifest: ImageManifest | undefined,
  kind: ImageKind,
  slug: string,
  variant: 'portrait' | 'icon' = 'icon',
  media?: MediaIndex,
): string | null {
  if (kind === 'characters') {
    const skin = media?.skins[slug]?.[0];
    if (skin) return variant === 'icon' ? (skin.icon ?? skin.image) : skin.image;
  } else if (media?.[kind][slug]) {
    return media[kind][slug]!;
  }
  if (!manifest) return null;
  if (kind === 'characters') {
    return manifest.characters[slug]?.includes(variant) ? `${BASE}/characters/${slug}/${variant}.webp` : null;
  }
  return manifest[kind].includes(slug) ? `${BASE}/${kind}/${slug}.webp` : null;
}

/** Hook gọn: URL ảnh hoặc null. */
export function useImage(kind: ImageKind, slug: string | null | undefined, variant: 'portrait' | 'icon' = 'icon') {
  const { data } = useImageManifest();
  const { data: media } = useMediaIndex();
  return slug ? imageUrl(data, kind, slug, variant, media) : null;
}

/** Danh sách skin của một nhân vật (skin mặc định đứng đầu). */
export function useSkins(slug: string | null | undefined): Skin[] {
  const { data: media } = useMediaIndex();
  return (slug && media?.skins[slug]) || [];
}

/** Banner nền của một nhân vật (null nếu chưa có). */
export function useBanner(slug: string | null | undefined): Banner | null {
  const { data: media } = useMediaIndex();
  return (slug && media?.banners[slug]) || null;
}
