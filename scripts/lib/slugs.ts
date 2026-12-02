/**
 * Danh sách slug hợp lệ cho ảnh: đọc từ DB qua anon key (SPECS 11);
 * nếu chưa cấu hình Supabase thì dùng seed-data.json làm dự phòng.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildSeedSql, type SeedData, type SeedSlugs } from '../seed.ts';

export type ImageKind = 'characters' | 'weapons' | 'armor' | 'visages' | 'buddies';
export const IMAGE_KINDS: ImageKind[] = ['characters', 'weapons', 'armor', 'visages', 'buddies'];

const TABLE: Record<ImageKind, string> = {
  characters: 'characters',
  weapons: 'weapons',
  armor: 'armor_pieces',
  visages: 'visages',
  buddies: 'buddies',
};

export async function loadSlugs(root: string): Promise<{ slugs: SeedSlugs; from: 'db' | 'seed' }> {
  const { config } = await import('dotenv');
  config({ path: resolve(root, '.env.local') });
  config({ path: resolve(root, '.env') });
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;

  if (url && key) {
    try {
      const entries = await Promise.all(
        IMAGE_KINDS.map(async (kind) => {
          const res = await fetch(`${url}/rest/v1/${TABLE[kind]}?select=slug&order=slug`, {
            headers: { apikey: key, Authorization: `Bearer ${key}` },
          });
          if (!res.ok) throw new Error(`${TABLE[kind]}: HTTP ${res.status}`);
          const rows = (await res.json()) as { slug: string }[];
          return [kind, rows.map((r) => r.slug)] as const;
        }),
      );
      return { slugs: Object.fromEntries(entries) as unknown as SeedSlugs, from: 'db' };
    } catch (err) {
      console.warn(`⚠ Không đọc được slug từ Supabase (${(err as Error).message}); dùng seed-data.json.`);
    }
  }

  const data = JSON.parse(readFileSync(resolve(root, 'seed-data.json'), 'utf8')) as SeedData;
  return { slugs: buildSeedSql(data).slugs, from: 'seed' };
}
