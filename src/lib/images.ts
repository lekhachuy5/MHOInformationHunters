/**
 * Ảnh tĩnh nhận theo slug (SPECS 11). Manifest do `npm run images` sinh ra:
 * public/images/manifest.json. Không có ảnh → null → component dùng ElementCrest/glyph.
 */
import { useQuery } from '@tanstack/react-query';

export type ImageKind = 'characters' | 'weapons' | 'armor' | 'visages' | 'buddies';

export interface ImageManifest {
  characters: Record<string, string[]>;
  weapons: string[];
  armor: string[];
  visages: string[];
  buddies: string[];
}

const EMPTY: ImageManifest = { characters: {}, weapons: [], armor: [], visages: [], buddies: [] };
const BASE = `${import.meta.env.BASE_URL}images`;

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

export function imageUrl(
  manifest: ImageManifest | undefined,
  kind: ImageKind,
  slug: string,
  variant: 'portrait' | 'icon' = 'icon',
): string | null {
  if (!manifest) return null;
  if (kind === 'characters') {
    return manifest.characters[slug]?.includes(variant) ? `${BASE}/characters/${slug}/${variant}.webp` : null;
  }
  return manifest[kind].includes(slug) ? `${BASE}/${kind}/${slug}.webp` : null;
}

/** Hook gọn: URL ảnh hoặc null. */
export function useImage(kind: ImageKind, slug: string | null | undefined, variant: 'portrait' | 'icon' = 'icon') {
  const { data } = useImageManifest();
  return slug ? imageUrl(data, kind, slug, variant) : null;
}
