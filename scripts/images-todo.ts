/**
 * npm run images:todo – liệt kê ảnh còn thiếu trong assets-src/ và ghi lại IMAGES-TODO.md.
 */
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSlugs, type ImageKind } from './lib/slugs.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'assets-src');
const EXTS = ['.png', '.jpg', '.jpeg', '.webp'];

const has = (dir: string, base: string) =>
  existsSync(dir) && readdirSync(dir).some((f) => f.slice(0, -extname(f).length) === base && EXTS.includes(extname(f).toLowerCase()));

const TITLES: Record<ImageKind, string> = {
  characters: 'Nhân vật', weapons: 'Vũ khí', armor: 'Giáp', visages: 'Visage', buddies: 'Buddy',
};

async function main() {
  const { slugs, from } = await loadSlugs(ROOT);
  const lines: string[] = [
    '# Danh sách ảnh cần chụp',
    '',
    `> Sinh bởi \`npm run images:todo\` (slug từ ${from === 'db' ? 'Supabase' : 'seed-data.json'}). Ô đã tick = đã có file.`,
    '',
    'Chép ảnh vào `assets-src/` đúng đường dẫn dưới (png/jpg/webp đều được). Tên = slug: chữ thường, bỏ dấu nháy, mọi ký tự khác chữ/số thành `-`.',
    '',
  ];
  let missing = 0;
  let total = 0;

  for (const kind of Object.keys(TITLES) as ImageKind[]) {
    const list = slugs[kind];
    if (kind === 'characters') {
      lines.push(`## ${TITLES[kind]} (${list.length})`, '', 'Mỗi thư mục cần `portrait.png` (toàn thân, nền đơn giản) và `icon.png` (vuông).', '');
      for (const slug of list) {
        const dir = join(SRC, 'characters', slug);
        const ok = has(dir, 'portrait') && has(dir, 'icon');
        total++;
        if (!ok) missing++;
        lines.push(`- [${ok ? 'x' : ' '}] \`characters/${slug}/\``);
      }
    } else {
      lines.push(`## ${TITLES[kind]} (${list.length})`, '');
      for (const slug of list) {
        const ok = has(join(SRC, kind), slug);
        total++;
        if (!ok) missing++;
        lines.push(`- [${ok ? 'x' : ' '}] \`${kind}/${slug}.png\``);
      }
    }
    lines.push('');
  }

  writeFileSync(join(ROOT, 'IMAGES-TODO.md'), lines.join('\n'));
  console.log(`Còn thiếu ${missing}/${total} ảnh → IMAGES-TODO.md`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
