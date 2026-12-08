# Security Policy / Chính sách bảo mật

[English](#english) | [Tiếng Việt](#tiếng-việt)

---

## English

### Supported versions

Only the site currently deployed on GitHub Pages (the `main` branch) and the production Supabase database are supported. Older builds are not patched.

### Reporting a vulnerability

**Please don't open a public issue.** Report it privately on GitHub:

1. Open the repository's **Security** tab → **Report a vulnerability**
   (https://github.com/lekhachuy5/MHOInformationHunters/security/advisories/new).
2. Describe the vulnerability, the steps to reproduce it, and its impact (for example, who can read or change which data).

The maintainer will respond within about **7 days** and let you know once it's fixed. If you like, you'll be credited in the advisory.

### In scope

- Bypassing Row Level Security: reading or changing tables, draft patches, the audit log or user profiles without permission.
- Privilege escalation in the admin pages (viewer → editor → admin), or calling the `invite-user` / `sync-sources` Edge Functions as a non-admin.
- Uploading dangerous files to the `media` bucket, or overwriting another character's files.
- XSS or code injection through wiki data, skin names, or banner image/video URLs.
- Leaked secrets (`sb_secret_…`, `service_role`, tokens) in the repository, the JS bundle or CI logs.

### Out of scope

- The publishable key (`sb_publishable_…`) appearing in the bundle – this is by design in Supabase; access is limited by RLS.
- Vulnerabilities in Supabase, GitHub Pages or browsers themselves – please report those to the vendor.
- Denial of service, spam, social engineering.
- Issues that only reproduce on your own local database.

### When testing

Test only against a **local** database (`npm run db:start`). Don't attack the production Supabase project, and don't read or change other people's data.

---

## Tiếng Việt

### Phiên bản được hỗ trợ

Chỉ bản đang chạy trên GitHub Pages (nhánh `main`) và database Supabase production được hỗ trợ. Không có bản phát hành cũ nào được vá.

### Báo cáo lỗ hổng

**Đừng mở issue công khai.** Hãy báo riêng qua GitHub:

1. Vào tab **Security** của repo → **Report a vulnerability**
   (https://github.com/lekhachuy5/MHOInformationHunters/security/advisories/new).
2. Mô tả lỗ hổng, các bước tái hiện, và ảnh hưởng (ví dụ: ai đọc/sửa được dữ liệu gì).

Maintainer sẽ phản hồi trong khoảng **7 ngày** và báo khi đã vá. Nếu bạn muốn, tên bạn sẽ được ghi công trong advisory.

### Những gì nằm trong phạm vi

- Vượt qua Row Level Security: người không có quyền đọc/sửa được bảng, bản nháp patch, audit log, hồ sơ người dùng.
- Leo quyền trong trang admin (viewer → editor → admin), hoặc gọi được Edge Function `invite-user` / `sync-sources` khi không phải admin.
- Upload được file nguy hiểm vào bucket `media` hoặc ghi đè file của nhân vật khác.
- XSS / chèn mã qua dữ liệu wiki, tên skin, URL ảnh/video banner.
- Lộ khoá bí mật (`sb_secret_…`, `service_role`, token) trong repo, bundle JS hoặc log CI.

### Ngoài phạm vi

- Publishable key (`sb_publishable_…`) xuất hiện trong bundle – đây là thiết kế của Supabase; quyền được giới hạn bằng RLS.
- Lỗ hổng của chính Supabase, GitHub Pages hoặc trình duyệt – hãy báo cho nhà cung cấp tương ứng.
- Tấn công từ chối dịch vụ, spam, social engineering.
- Lỗi chỉ tái hiện được trên database local của bạn.

### Khi kiểm thử

Chỉ thử trên database **local** (`npm run db:start`). Không thử tấn công vào dự án Supabase production, không đọc hay sửa dữ liệu của người khác.
