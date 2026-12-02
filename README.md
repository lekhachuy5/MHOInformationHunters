# MHOInformationHunters

Wiki Adventurer cho **Monster Hunter Outlanders** – build, skill, đội hình, trang bị, visage; song ngữ Việt – Anh; dữ liệu gắn theo patch; trang admin có phân quyền và lịch sử thay đổi hoàn tác được.

Stack: React 18 + Vite + TypeScript · Tailwind · TanStack Query · Motion · Supabase (Postgres + Auth + RLS) · GitHub Pages.

> Tài liệu đầy đủ: `SPECS.md` (đặc tả) và `DOCUMENTATION.md` (bối cảnh, quy trình) trong project Claude "MHO WIki". Nên chép hai file đó vào `docs/` của repo.

---

## Chạy lần đầu

Yêu cầu: Node 20+, Docker Desktop, Git.

```bash
npm install                      # tạo package-lock.json – nhớ commit file này (CI dùng npm ci)
npx supabase start               # Postgres + Auth + Studio local (Docker); in ra URL + anon key
cp .env.example .env.local       # điền VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
npx supabase db reset            # chạy migrations 0001–0007 + supabase/seed.sql
npm run db:types                 # sinh src/types/db.ts từ schema
npm run dev                      # http://localhost:5173/MHOInformationHunters/
```

- Studio: http://localhost:54323 · Email local (Inbucket): http://localhost:54324
- Kiểm thử DB: `npm run db:test` (pgTAP – RLS + audit)

### Tạo admin đầu tiên (local)

Đăng ký công khai bị tắt (chỉ mời). Tạo user trong Studio → *Authentication → Add user* (hoặc *Invite*), rồi chạy trong SQL editor:

```sql
UPDATE profiles SET role = 'admin'
WHERE id = (SELECT id FROM auth.users WHERE email = 'ban@example.com');
```

Đăng nhập ở `/#/admin` bằng magic link (xem mail trong Inbucket).

---

## Scripts

| Lệnh | Việc |
|---|---|
| `dev`, `build`, `preview`, `typecheck` | Vite / TypeScript |
| `db:start`, `db:stop`, `db:reset` | Supabase local |
| `db:new <tên>` | Tạo migration mới |
| `db:seed:sql` | Sinh `supabase/seed.sql` từ `seed-data.json` |
| `db:seed` | Sinh + chạy seed lên `SUPABASE_DB_URL` (mặc định DB local) |
| `db:types` | Sinh `src/types/db.ts` |
| `db:test`, `db:lint` | pgTAP, lint SQL |
| `images` | `assets-src/` → `public/images/*.webp` + `manifest.json` |
| `images:todo` | Ghi lại `IMAGES-TODO.md` (ảnh còn thiếu) |

---

## Cấu trúc

```
supabase/
  config.toml
  migrations/        0001 types · 0002 lookups · 0003 core · 0004 library/builds/teams
                     0005 audit · 0006 RLS · 0007 RPC
  tests/             rls.test.sql, audit.test.sql (pgTAP)
  seed.sql           sinh tự động – không sửa tay
scripts/             seed.ts, build-images.ts, images-todo.ts
src/
  api/               hook TanStack Query + kiểu RPC
  app/               App (HashRouter), AuthProvider, PatchProvider
  components/        UI kit Guild × HUD
  features/          home, character (5 tab), patch-notes
  admin/             lazy-load: đăng nhập, chặn quyền, Dashboard (+ khung các màn hình)
  locales/           vi.json, en.json
.github/workflows/   deploy, db-migrate, ci, backup
seed-data.json       dữ liệu nghiên cứu ban đầu (chỉ dùng để seed)
```

---

## Khác biệt so với SPECS (đã quyết khi dựng)

| Mục | SPECS | Thực tế | Lý do |
|---|---|---|---|
| Hàm quyền | `current_role()` | `app_current_role()` | `current_role` là từ khóa SQL |
| Seed | supabase-js + service_role | sinh `supabase/seed.sql`, chạy bằng kết nối Postgres (`SUPABASE_DB_URL`) | Cần `SET LOCAL audit.skip` trong cùng transaction; `supabase db reset` tự nạp |
| Slug | quy tắc mục 6 | thêm bước bỏ dấu tiếng Việt | Slug team như `lua-manh-nhat` là ASCII |
| Lỗi xung đột | "Đã có người sửa…" | SQLSTATE `PT409` → HTTP 409, `details` là JSON `{updated_at, updated_by}` | PostgREST tự đổi mã |
| Lý do thay đổi | header `x-change-reason` | header (URL-encode, DB tự giải mã) **hoặc** khóa `reason` trong payload `save_build`/`save_team` | Header HTTP chỉ nhận ASCII; dự phòng nếu CORS chặn header |
| `patch_changes` | tóm tắt từ audit | so sánh dữ liệu gắn patch với patch published liền trước | Người xem không đọc được audit; kết quả ổn định hơn |
| Đường dẫn Pages | `/mho-wiki/` | `/MHOInformationHunters/` | Tên repo mới |
| Repo backup | `mho-wiki-backup` | `MHOInformationHunters-backup` | Tên repo mới |

Visage "Kushala Daora's Tempest" được tạo trong thư viện với ghi chú *cần xác minh ô*; chưa gắn vào build nào.

---

## Production lần đầu

Làm theo DOCUMENTATION mục 4.4, thay `mho-wiki` bằng `MHOInformationHunters`:

1. Tạo dự án Supabase (Singapore). Auth: tắt đăng ký; bật Email + GitHub; Redirect URLs `https://<user>.github.io/MHOInformationHunters/` và `http://localhost:5173/MHOInformationHunters/`.
2. `npx supabase link --project-ref <ref>` → `npx supabase db push`.
3. Seed một lần: `SUPABASE_DB_URL=<connection string> npm run db:seed`.
4. GitHub → Settings: Pages = GitHub Actions; Variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; Secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_DB_URL`, `BACKUP_REPO_TOKEN`.
5. Tạo repo private `MHOInformationHunters-backup`.
6. Push `main`.

---

## Trạng thái theo lộ trình (DOCUMENTATION mục 8)

- [x] 1 – Khung Vite + React + TS; Supabase local; migrations; seed
- [x] 2 – Audit, RLS, RPC (fork/publish/save/revert); test pgTAP
- [x] 3 – UI kit Guild × HUD; trang chủ; trang nhân vật 5 tab
- [x] 4 – i18n VI/EN, chọn patch, trang thay đổi patch
- [~] 5 – Auth + khung admin + Dashboard (chưa có form Nhân vật / Build editor)
- [ ] 6 – Admin: Team, Thư viện, Danh mục, Patch, Lịch sử + hoàn tác, Người dùng
- [~] 7 – Workflows đã viết; chưa chạy trên production
- [ ] 8 – Ảnh, dịch `en`, âm thanh UI

Ảnh là tài sản của Capcom / TiMi Studio – chỉ dùng cá nhân, ghi nguồn ở footer.
