# Contributing / Đóng góp

[English](#english) | [Tiếng Việt](#tiếng-việt)

---

## English

Thanks for helping make the wiki better! There are three ways to contribute, from easiest to hardest:

| You want to | How |
|---|---|
| Report wrong data (tier, skill, build, team, equipment, translation) | Open a **Data correction** issue, with a source |
| Report a UI or feature bug | Open a **Bug report** issue |
| Fix code or add a feature | Fork → branch → pull request (see below) |

> Wiki data (characters, builds, tiers…) lives in Supabase, **not** in the code. Editors change it directly on the `/admin` pages. If you don't have admin access, a **Data correction** issue is the fastest route.

### Setting up

Follow **Chạy lần đầu** (first run) in [README.md](README.md). In short:

```bash
npm install
npm run db:start && npm run db:reset   # Docker – local database with seed data
cp .env.example .env.local             # fill in the local URL + publishable key
npm run dev
```

Node 20+ (see `.nvmrc`).

### Pull request workflow

1. Branch off `main`: `feat/…`, `fix/…`, `data/…`, `docs/…`.
2. Keep commits small with clear messages, e.g. `fix(admin): keep CRLF when saving banner`, `feat(character): add Skin tab`.
3. Before opening the PR, run:
   ```bash
   npm run typecheck
   npm run build
   npm run db:test      # if you changed supabase/ and have Docker
   ```
4. Fill in the PR checklist. For UI changes, attach before/after screenshots (desktop, plus mobile if you can).

CI runs `supabase db reset`, `db lint`, the pgTAP tests, a check that `seed.sql` is up to date, and `npm run build`. A PR is merged only when CI is green.

### Project rules

**Database / migrations**

- Migrations are **append-only**: create a new file with `npm run db:new <name>` using the next number in `supabase/migrations/`. Never edit a migration that has already run in production.
- Every new table must enable RLS with explicit policies, and record changes to the audit log with the existing trigger.
- Patch-scoped data (`character_tiers`, `kit_entries`, `builds`, `teams`) has `valid_from` / `valid_to`. Don't `UPDATE` published rows – use a draft patch (`fork_for_patch`) or the `save_build` / `save_team` RPCs.
- After a schema change, run `npm run db:types` to refresh `src/types/db.ts`.

**Frontend**

- All visible text goes through i18next. Add every key to **both** `src/locales/vi.json` and `src/locales/en.json`.
- Use the tokens in `src/index.css` / `tailwind.config.ts` (`--accent`, `--surface`…) instead of hard-coding new colours.
- Respect `prefers-reduced-motion` and keep keyboard focus visible.

**Secrets & keys**

- The frontend only uses the **publishable key** (`sb_publishable_…`). Never commit `sb_secret_…`, `service_role`, `.env.local` or GitHub tokens.
- CI variables belong in *Settings → Environments → prod*, not in code.

**Images & text**

- Game images belong to Capcom / TiMi Studio: non-commercial use only, with credit. Don't upload images from other sites whose terms don't allow it.
- Skill and build descriptions must be written in your own words, not copied from other guide sites.

### License

Your code contributions are released under the [MIT License](LICENSE). Game assets are not covered by it.

---

## Tiếng Việt

Cảm ơn bạn muốn giúp wiki tốt hơn! Có ba cách đóng góp, từ dễ đến khó:

| Bạn muốn | Cách làm |
|---|---|
| Báo dữ liệu sai (tier, skill, build, đội hình, trang bị, bản dịch) | Mở issue **Sửa dữ liệu** – kèm nguồn |
| Báo lỗi giao diện / chức năng | Mở issue **Báo lỗi** |
| Sửa code, thêm tính năng | Fork → branch → pull request (xem bên dưới) |

> Dữ liệu wiki (nhân vật, build, tier…) nằm trong Supabase, **không** nằm trong code. Người có quyền editor sửa trực tiếp trên trang `/admin`. Nếu bạn không có quyền admin, mở issue **Sửa dữ liệu** là nhanh nhất.

### Chuẩn bị môi trường

Làm theo mục **Chạy lần đầu** trong [README.md](README.md). Tóm tắt:

```bash
npm install
npm run db:start && npm run db:reset   # Docker – database local có seed
cp .env.example .env.local             # điền URL + publishable key local
npm run dev
```

Node 20+ (xem `.nvmrc`).

### Quy trình pull request

1. Tạo branch từ `main`: `feat/…`, `fix/…`, `data/…`, `docs/…`.
2. Commit nhỏ, message rõ ràng. Ví dụ: `fix(admin): giữ CRLF khi lưu banner`, `feat(character): thêm tab Skin`.
3. Trước khi mở PR, chạy:
   ```bash
   npm run typecheck
   npm run build
   npm run db:test      # nếu bạn sửa supabase/ và có Docker
   ```
4. Điền checklist trong mẫu PR. UI thay đổi → kèm ảnh chụp trước/sau (desktop + mobile nếu được).

CI chạy `supabase db reset`, `db lint`, test pgTAP, kiểm tra `seed.sql` khớp và `npm run build`. PR chỉ được merge khi CI xanh.

### Quy ước quan trọng

**Database / migration**

- Migration **chỉ thêm, không sửa**: tạo file mới bằng `npm run db:new <tên>`, đánh số tiếp theo trong `supabase/migrations/`. Không sửa migration đã chạy trên production.
- Mọi bảng mới phải bật RLS và có policy rõ ràng. Ghi thay đổi vào audit bằng trigger có sẵn.
- Dữ liệu theo patch (`character_tiers`, `kit_entries`, `builds`, `teams`) có `valid_from` / `valid_to`. Không `UPDATE` dòng đã publish – dùng bản nháp patch (`fork_for_patch`) hoặc RPC `save_build` / `save_team`.
- Sửa schema xong thì chạy `npm run db:types` để cập nhật `src/types/db.ts`.

**Frontend**

- Mọi chữ hiển thị đi qua i18next. Thêm key vào **cả** `src/locales/vi.json` và `src/locales/en.json`.
- Màu, font dùng token trong `src/index.css` / `tailwind.config.ts` (`--accent`, `--surface`…), không hard-code mã màu mới.
- Tôn trọng `prefers-reduced-motion`; giữ focus bàn phím nhìn thấy được.

**Bí mật & khoá**

- Frontend chỉ dùng **publishable key** (`sb_publishable_…`). Tuyệt đối không commit `sb_secret_…`, `service_role`, `.env.local`, hay token GitHub.
- Biến cho CI đặt ở *Settings → Environments → prod*, không đặt trong code.

**Ảnh & nội dung**

- Ảnh game là tài sản của Capcom / TiMi Studio, chỉ dùng phi thương mại và ghi nguồn. Không upload ảnh từ trang khác khi điều khoản của họ không cho phép.
- Mô tả skill / build: tự viết lại bằng lời của bạn, không chép nguyên văn từ trang hướng dẫn khác.

### Giấy phép

Đóng góp code của bạn được phát hành theo [MIT](LICENSE). Tài sản game không thuộc giấy phép này.
