# MHOInformationHunters

Wiki Adventurer cho **Monster Hunter Outlanders** – build, skill, đội hình, trang bị, visage; song ngữ Việt – Anh; dữ liệu gắn theo patch; trang admin có phân quyền và lịch sử thay đổi hoàn tác được.

> **Disclaimer / Tuyên bố miễn trừ**
>
> This is a personal, non-profit fan project that only gathers information for players. It is not used for any commercial purpose – nothing is sold, advertised or charged for. *Monster Hunter Outlanders* and all related names, images and game assets are the property of Capcom Co., Ltd. and TiMi Studio Group. This project is not affiliated with or endorsed by them, and does not intend to infringe anyone's rights. If you own any content here and want it removed, please [open a removal request](https://github.com/lekhachuy5/MHOInformationHunters/issues/new?template=content_removal.yml) and it will be taken down promptly.
>
> Đây là dự án fan cá nhân, phi lợi nhuận, chỉ để tổng hợp thông tin cho người chơi. Không dùng cho mục đích kinh doanh – không bán, không quảng cáo, không thu phí. *Monster Hunter Outlanders* cùng tên, hình ảnh và tài sản trong game thuộc về Capcom Co., Ltd. và TiMi Studio Group. Dự án không liên kết hay được họ bảo trợ, và không có ý xâm phạm quyền của bất kỳ ai. Nếu bạn là chủ sở hữu nội dung và muốn gỡ, hãy [gửi yêu cầu gỡ](https://github.com/lekhachuy5/MHOInformationHunters/issues/new?template=content_removal.yml) – nội dung sẽ được gỡ ngay.

Stack: React 18 + Vite + TypeScript · Tailwind · TanStack Query · Motion · Supabase (Postgres + Auth + RLS) · GitHub Pages.

> Tài liệu đầy đủ: `SPECS.md` (đặc tả) và `DOCUMENTATION.md` (bối cảnh, quy trình) trong project Claude "MHO WIki". Nên chép hai file đó vào `docs/` của repo.

---

## Chạy lần đầu

Có 2 cách chạy database. Frontend giống nhau ở cả hai.

| | **A. Docker (local)** | **B. Supabase Cloud** |
|---|---|---|
| Cần cài | Node 20+, Git, **Docker Desktop** (Windows: bật WSL 2) | Node 20+, Git |
| Database | Chạy trên máy, `db reset` là sạch lại | Dự án thật trên supabase.com (gói Free) |
| Test pgTAP (`db:test`) | Có | Không (CI trên GitHub vẫn chạy) |
| Studio / hộp mail | localhost:54323 / localhost:54324 | Dashboard supabase.com / mail thật |
| Hợp khi | Phát triển lâu dài, thử nghiệm thoải mái | Không cài được Docker, muốn chạy ngay |

Bước chung cho cả hai:

```bash
npm install          # tạo package-lock.json – nhớ commit file này (CI dùng npm ci)
```

### A. Docker (local)

```bash
npx supabase start               # Postgres + Auth + Studio (Docker); in ra API URL + anon key
npx supabase db reset            # chạy migrations 0001–0007 + supabase/seed.sql
npm run db:types                 # sinh src/types/db.ts từ DB local
```

Tạo `.env.local` (chép từ `.env.example`):

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<anon key do `supabase start` in ra>
```

```bash
npm run dev                      # http://localhost:5173/MHOInformationHunters/
npm run db:test                  # pgTAP – RLS + audit
```

- Studio: http://localhost:54323 · Mail local (magic link): http://localhost:54324
- Dừng: `npm run db:stop`. Làm sạch dữ liệu: `npm run db:reset`.

### B. Supabase Cloud (không cần Docker)

1. Tạo dự án trên [supabase.com](https://supabase.com) (region Singapore), ghi nhớ **mật khẩu database**.
2. Liên kết và đẩy schema + dữ liệu mẫu:

   ```bash
   npx supabase login
   npx supabase link --project-ref <project-ref>     # ref nằm trong URL dashboard
   npx supabase db push --include-seed               # migrations + supabase/seed.sql
   npm run db:types:linked                           # sinh src/types/db.ts từ dự án cloud
   ```

3. Tạo `.env.local`:

   ```
   VITE_SUPABASE_URL=https://<project-ref>.supabase.co
   VITE_SUPABASE_ANON_KEY=<Project Settings → API → anon public>
   ```

4. `npm run dev` → http://localhost:5173/MHOInformationHunters/

Lưu ý với cloud:
- **Không dùng** `db reset`, `db:start`, `db:test`, `db:types` (các lệnh này cần Docker). Riêng `npx supabase db reset --linked` sẽ **xoá sạch DB cloud** – đừng chạy.
- Thêm migration mới: `npm run db:new <tên>` → viết SQL → `npm run db:push` → `npm run db:types:linked`.
- Seed lại sau này (nếu cần): đặt `SUPABASE_DB_URL` trong `.env.local` = chuỗi kết nối *Session pooler* (Dashboard → **Connect**), rồi `npm run db:seed`.
- PowerShell 5: nếu tự chạy `supabase gen types ... > src/types/db.ts` mà Vite báo lỗi đọc file, dùng `| Out-File -Encoding utf8 src/types/db.ts`.

### Cấu hình Auth (cả hai cách)

Đăng ký công khai bị tắt – chỉ mời. Với **cloud**, vào Dashboard:
- Authentication → Sign In / Providers: tắt *Allow new users to sign up*; bật Email (và GitHub nếu dùng).
- Authentication → URL Configuration: Site URL `http://localhost:5173/MHOInformationHunters/`; Redirect URLs thêm `http://localhost:5173/MHOInformationHunters/` và `https://<user>.github.io/MHOInformationHunters/`.

(Docker local đã cấu hình sẵn trong `supabase/config.toml`.)

### Tạo admin đầu tiên

1. Tạo user: Studio (A) hoặc Dashboard (B) → *Authentication → Users → Add user / Invite user*.
2. SQL Editor:

   ```sql
   UPDATE profiles SET role = 'admin'
   WHERE id = (SELECT id FROM auth.users WHERE email = 'ban@example.com');
   ```

3. Mở `/#/admin`, nhập email để nhận magic link (A: xem ở localhost:54324; B: hộp mail thật – mail mặc định của Supabase giới hạn vài email/giờ).

---

## Nút "Kiểm tra cập nhật" (AI đề xuất dữ liệu mới)

Admin → Dashboard (hoặc *Đề xuất cập nhật*) có khung **Kiểm tra cập nhật** với hai cách:

**Cách mặc định – nhập tay, không tốn phí API**
1. Bấm **Sao chép prompt** (prompt có sẵn danh sách nguồn + Adventurer + định dạng JSON).
2. Dán vào Claude trên claude.ai (bật tìm kiếm web). Claude đọc các nguồn và trả về một khối ```json.
3. Dán khối đó vào ô thứ 2 → **Tạo đề xuất**. Edge Function chạy ở chế độ `import`: bỏ qua bước đọc trang + gọi API,
   nhưng vẫn áp đúng các quy tắc bên dưới (từ bước 3). Không cần `ANTHROPIC_API_KEY`, chỉ cần deploy function.

**Cách tự động – Claude API (tính phí)**: liên kết "Hoặc chạy tự động bằng Claude API" ngay dưới nút. Khi bấm:

1. Edge Function `sync-sources` đọc các nguồn được bật (`sources.attributes.sync = true`: bảng tier + trang build theo vũ khí của GameWith, tier AxeeTech).
2. Claude API trích tier và build thành dữ liệu có cấu trúc, so với patch hiện tại.
3. Chỉ tạo **đề xuất** khi có khác biệt, theo quy tắc:
   - Tier: chỉ lấy từ nguồn `primary`.
   - Build: chỉ cho nhân vật tier A trở lên; nguồn `primary` hoặc ≥ 2 nguồn trùng nhau → *Đã xác nhận*, còn lại → *Suy luận*.
   - Đề xuất đã từng tạo (kể cả đã bỏ) không bị tạo lại.
4. Bạn duyệt từng đề xuất trong *Đề xuất cập nhật* → ghi vào **patch nháp** (có lịch sử, hoàn tác được) → **Publish** khi sẵn sàng.

AI không bao giờ tự sửa dữ liệu trên site. Nút có thời gian chờ 10 phút giữa hai lần bấm.

### Cài đặt (một lần)

```bash
npm run db:push                                         # migration 0008 (Cloud) – Docker: npx supabase db reset
npm run db:types:linked                                 # cập nhật src/types/db.ts
npx supabase secrets set ANTHROPIC_API_KEY=sk-ant-...   # CHỈ cần cho cách tự động; khoá từ platform.claude.com/settings/keys
npx supabase functions deploy sync-sources --use-api    # --use-api: không cần Docker
```

Tuỳ chọn: `npx supabase secrets set ANTHROPIC_MODEL=...` (mặc định `claude-sonnet-5-5`), `SYNC_COOLDOWN_MINUTES=10`.

Chạy local với Docker: tạo `supabase/functions/.env` chứa `ANTHROPIC_API_KEY=...` rồi `npx supabase functions serve`.
 
Thêm / tắt nguồn: sửa cột `attributes` của bảng `sources` trong Dashboard (`{"sync": true, "kind": "builds", "trust": "primary", "weapon": "ls"}`).

> Một số trang hướng dẫn có điều khoản hạn chế việc tự động đọc nội dung – hãy kiểm tra điều khoản nguồn trước khi dùng. AI chỉ trích dữ liệu (tên skill, level, món giáp) và tự viết lại phần mô tả.

---

## Scripts

| Lệnh | Việc |
|---|---|
| `dev`, `build`, `preview`, `typecheck` | Vite / TypeScript |
| `db:start`, `db:stop`, `db:reset` | Supabase local (Docker) |
| `db:new <tên>` | Tạo migration mới |
| `db:push` | Đẩy migrations lên dự án cloud đã `link` |
| `db:seed:sql` | Sinh `supabase/seed.sql` từ `seed-data.json` |
| `db:seed` | Sinh + chạy seed lên `SUPABASE_DB_URL` (mặc định DB local) |
| `db:types` | Sinh `src/types/db.ts` từ DB local (Docker) |
| `db:types:linked` | Sinh `src/types/db.ts` từ dự án cloud |
| `db:test`, `db:lint` | pgTAP, lint SQL (Docker) |
| `images` | `assets-src/` → `public/images/*.webp` + `manifest.json` |
| `images:todo` | Ghi lại `IMAGES-TODO.md` (ảnh còn thiếu) |

---

## Cấu trúc

```
supabase/
  config.toml
  migrations/        0001 types · 0002 lookups · 0003 core · 0004 library/builds/teams
                     0005 audit · 0006 RLS · 0007 RPC · 0008 đề xuất cập nhật
  functions/         sync-sources (Edge Function – nút Kiểm tra cập nhật)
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
| Font tiêu đề | Cinzel | Alegreya SC | Cinzel không có dấu tiếng Việt (chữ có dấu bị lấy từ font khác) |
| Đường dẫn Pages | `/mho-wiki/` | `/MHOInformationHunters/` | Tên repo mới |
| Repo backup | `mho-wiki-backup` | `MHOInformationHunters-backup` | Tên repo mới |

Visage "Kushala Daora's Tempest" được tạo trong thư viện với ghi chú *cần xác minh ô*; chưa gắn vào build nào.

---

## Cách admin sửa dữ liệu (patch nháp)

- Bảng gắn patch (tier, kit, build, team) luôn sửa ở **patch đang làm** = patch nháp nếu có, nếu không là patch hiện tại.
- Có nháp: sửa một mục thuộc patch đã publish → hệ thống tự **fork** sang nháp (RPC `fork_for_patch`); site công khai chỉ đổi khi **Publish** ở màn Patch. Xoá trong nháp = mục ngừng hiệu lực từ nháp.
- Không có nháp: chỉ admin sửa thẳng dữ liệu đang hiện; editor cần admin tạo nháp trước.
- Thư viện / danh mục / thông tin nhân vật / buddy không gắn patch – sửa là đổi ngay.
- Ô "Lý do thay đổi" ở thanh lưu ghi vào Lịch sử; admin hoàn tác một thay đổi hoặc cả lần lưu ở màn Lịch sử.

### Ảnh upload trong admin (migration 0009)

```bash
npm run db:push            # tạo bucket Storage "media", cột image_path, bảng character_skins, RPC list_media
npm run db:types:linked    # cập nhật src/types/db.ts (tuỳ chọn – code đã gọi không kèm kiểu)
```

- **Thư viện:** vũ khí, giáp, visage, buddy có ô *Ảnh* – kéo thả hoặc chọn file; trình duyệt tự nén WebP (cắt vuông 320px) rồi tải lên bucket `media`.
- **Nhân vật → tab Skin:** mỗi nhân vật nhiều skin (ảnh toàn thân ≤ 1600px + icon vuông tuỳ chọn). Skin **mặc định** là ảnh chính trên trang chủ, thẻ, hero; có từ 2 skin, trang nhân vật hiện ô chọn skin.
- Chưa upload → site dùng ảnh tĩnh trong repo (`npm run images`) rồi tới huy hiệu hệ.
- Supabase gói Free: 1 GB Storage – ảnh đã nén thường 50–300 KB/ảnh.

### Banner nền & ảnh động (migration 0011)

```bash
npm run db:push            # mở bucket cho GIF/APNG/MP4/WebM (≤ 20 MB), list_media trả thêm banners
```

- **Nhân vật → tab Skin & banner → Banner nền:** ảnh tĩnh (nén WebP ≤ 2400px), GIF / WebP động / APNG (≤ 8 MB, giữ nguyên) hoặc video MP4/WebM (≤ 20 MB, không tiếng, lặp). Thanh trượt chỉnh tiêu điểm ngang/dọc và độ tối lớp phủ; xem trước khung 21:9.
- Banner hiện sau ảnh nhân vật ở hero trang chủ và trang chi tiết. Video tắt tiếng, phát lặp; người dùng bật *giảm chuyển động* sẽ thấy khung đứng yên.
- Ảnh skin và icon nay nhận cả ảnh động (GIF/WebP động/APNG) – tải lên nguyên bản, không nén.
- Ảnh động/video nặng hơn nhiều: nên giữ GIF < 3 MB, video 5–10 giây 720p.

### Edge Function cho màn Người dùng

```bash
npx supabase functions deploy invite-user --use-api   # mời qua email + xem email người dùng; không cần secret
```

Thêm URL site (local + GitHub Pages) vào *Authentication → URL Configuration → Redirect URLs* để link mời quay về đúng trang.

---

## Production lần đầu

Làm theo DOCUMENTATION mục 4.4, thay `mho-wiki` bằng `MHOInformationHunters`:

1. **Dự án Supabase:** nếu đã làm cách **B** thì dự án cloud đó chính là production – chỉ cần thêm Redirect URL `https://<user>.github.io/MHOInformationHunters/`. Nếu dùng cách **A**, làm các bước của cách B cho một dự án mới.
2. Chuyển 4 file trong `_move-to-.github-workflows/` vào `.github/workflows/`, push repo lên GitHub (tên `MHOInformationHunters`).
3. GitHub → Settings: Pages = GitHub Actions; Variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`; Secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`, `SUPABASE_DB_URL`, `BACKUP_REPO_TOKEN`.
4. Tạo repo private `MHOInformationHunters-backup`.
5. Push `main` → workflow tự migrate (nếu có migration mới) + deploy.

---

## Trạng thái theo lộ trình (DOCUMENTATION mục 8)

- [x] 1 – Khung Vite + React + TS; Supabase local; migrations; seed
- [x] 2 – Audit, RLS, RPC (fork/publish/save/revert); test pgTAP
- [x] 3 – UI kit Guild × HUD; trang chủ; trang nhân vật 5 tab
- [x] 4 – i18n VI/EN, chọn patch, trang thay đổi patch
- [x] 5 – Auth + khung admin + Dashboard + Kiểm tra cập nhật / duyệt đề xuất + form Nhân vật (Thông tin, Tier, Kit, Builds, Buddy, Lịch sử) + Build editor (`save_build`)
- [x] 6 – Admin: Team (`save_team`), Thư viện, Danh mục, Patch (nháp / sửa nhanh tier / so sánh / publish), Lịch sử + hoàn tác, Người dùng (mời qua Edge Function `invite-user`)
- [~] 7 – Workflows đã viết; chưa chạy trên production
- [ ] 8 – Ảnh, dịch `en`, âm thanh UI

Ảnh là tài sản của Capcom / TiMi Studio – chỉ dùng phi thương mại, ghi nguồn ở footer. Xem mục *Disclaimer* ở đầu file.
