// Phải import đầu tiên: bắt lỗi đăng nhập trên URL trước khi router đọc hash.
import '@/lib/authRedirect';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from '@/app/App';
import '@/lib/i18n';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
