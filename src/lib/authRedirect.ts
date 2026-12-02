/**
 * Supabase trả lỗi đăng nhập về URL dạng
 *   /?error=access_denied&error_code=otp_expired&error_description=...#error=...
 * Với HashRouter, phần "#error=..." bị hiểu là route → trang "Không tìm thấy".
 * Module này chạy TRƯỚC router (import đầu tiên trong main.tsx): lưu lỗi lại, dọn URL,
 * rồi đưa người dùng về /#/admin để màn hình đăng nhập hiện thông báo.
 */
const KEY = 'mho-auth-error';
const PARAMS = ['error', 'error_code', 'error_description'];

export interface AuthRedirectError {
  code: string | null;
  message: string;
}

function capture() {
  try {
    const url = new URL(window.location.href);
    const hash = url.hash.replace(/^#\/?/, '');
    const hashParams = new URLSearchParams(/(^|&)error(_code|_description)?=/.test(hash) ? hash : '');
    const get = (k: string) => url.searchParams.get(k) ?? hashParams.get(k);

    const message = get('error_description') ?? get('error');
    if (!message) return;

    sessionStorage.setItem(KEY, JSON.stringify({ code: get('error_code'), message } satisfies AuthRedirectError));
    PARAMS.forEach((k) => url.searchParams.delete(k));
    window.history.replaceState(null, '', `${url.pathname}${url.search}#/admin`);
  } catch {
    /* không chặn app vì lỗi này */
  }
}

capture();

/** Lỗi đăng nhập vừa bắt được, nếu có (không xoá – StrictMode có thể gọi 2 lần). */
export function takeAuthRedirectError(): AuthRedirectError | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as AuthRedirectError) : null;
  } catch {
    return null;
  }
}

export function clearAuthRedirectError() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* bỏ qua */
  }
}
