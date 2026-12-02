/**
 * npm run images – assets-src/** → public/images/** (WebP) + manifest.json (SPECS 11)
 *
 *   assets-src/characters/<slug>/portrait.png  → public/images/characters/<slug>/portrait.webp (cao ≤ 1600, q82)
 *   assets-src/characters/<slug>/icon.png      → public/images/characters/<slug>/icon.webp (256², q85)
 *   assets-src/<kind>/<slug>.png               → public/images/<kind>/<slug>.webp (256², q85)
 *
 * Báo file sai tên hoặc slug không tồn tại. Thoát với mã lỗi 1 nếu có cảnh báo và chạy với --strict.
 */
import { existsSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { IMAGE_KINDS, loadSlugs } from './lib/slugs.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'assets-src');
const OUT = join(ROOT, 'public', 'images');
const EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const CHARACTER_VARIANTS = new Set(['portrait', 'icon']);

export interface ImageManifest {
  characters: Record<string, string[]>;
  weapons: string[];
  armor: string[];
  visages: string[];
  buddies: string[];
}

async function main() {
  const strict = process.argv.includes('--strict');
  const { slugs, from } = await loadSlugs(ROOT);
  console.log(`Slug hợp lệ lấy từ ${from === 'db' ? 'Supabase' : 'seed-data.json'}.`);

  rmSync(OUT, { recursive: true, force: true });
  mkdirSync(OUT, { recursive: true });

  const manifest: ImageManifest = { characters: {}, weapons: [], armor: [], visages: [], buddies: [] };
  const warnings: string[] = [];
  let count = 0;

  if (!existsSync(SRC)) {
    console.log('Chưa có thư mục assets-src/ – chỉ sinh manifest rỗng.');
  } else {
    for (const kind of IMAGE_KINDS) {
      const dir = join(SRC, kind);
      if (!existsSync(dir)) continue;
      const valid = new Set(slugs[kind]);

      if (kind === 'characters') {
        for (const slug of readdirSync(dir)) {
          const sub = join(dir, slug);
          if (!statSync(sub).isDirectory()) {
            warnings.push(`characters/${slug}: phải là thư mục characters/<slug>/`);
            continue;
          }
          if (!valid.has(slug)) {
            warnings.push(`characters/${slug}: slug không tồn tại – bỏ qua`);
            continue;
          }
          for (const file of readdirSync(sub)) {
            const ext = extname(file).toLowerCase();
            const variant = file.slice(0, -ext.length);
            if (!EXTS.has(ext) || !CHARACTER_VARIANTS.has(variant)) {
              warnings.push(`characters/${slug}/${file}: tên phải là portrait.* hoặc icon.*`);
              continue;
            }
            const target = join(OUT, 'characters', slug, `${variant}.webp`);
            mkdirSync(dirname(target), { recursive: true });
            const img = sharp(join(sub, file));
            if (variant === 'portrait') {
              await img.resize({ height: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(target);
            } else {
              await img.resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toFile(target);
            }
            (manifest.characters[slug] ??= []).push(variant);
            count++;
          }
        }
        continue;
      }

      for (const file of readdirSync(dir)) {
        const ext = extname(file).toLowerCase();
        const slug = file.slice(0, -ext.length);
        if (!EXTS.has(ext)) {
          warnings.push(`${kind}/${file}: định dạng không hỗ trợ`);
          continue;
        }
        if (!valid.has(slug)) {
          warnings.push(`${kind}/${file}: slug "${slug}" không tồn tại – bỏ qua`);
          continue;
        }
        const target = join(OUT, kind, `${slug}.webp`);
        mkdirSync(dirname(target), { recursive: true });
        await sharp(join(dir, file)).resize(256, 256, { fit: 'cover' }).webp({ quality: 85 }).toFile(target);
        manifest[kind].push(slug);
        count++;
      }
      manifest[kind].sort();
    }
  }

  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest));
  console.log(`✔ ${count} ảnh → public/images/ (manifest.json)`);
  if (warnings.length) {
    console.warn(`⚠ ${warnings.length} cảnh báo:\n  - ${warnings.join('\n  - ')}`);
    if (strict) process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
