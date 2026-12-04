import type { Config } from 'tailwindcss';

// Màu lấy từ CSS variables (SPECS 9.1) để đổi theme/hệ không cần build lại.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        'surface-2': 'var(--surface-2)',
        'surface-3': 'var(--surface-3)',
        bar: 'var(--bar)',
        line: 'var(--line)',
        'line-soft': 'var(--line-soft)',
        brass: 'var(--brass)',
        accent: 'var(--accent)',
        'accent-light': 'var(--accent-light)',
        'accent-ink': 'var(--accent-ink)',
        'brass-deep': 'var(--brass-deep)',
        'brass-light': 'var(--brass-light)',
        ink: 'var(--ink)',
        'ink-strong': 'var(--ink-strong)',
        'ink-soft': 'var(--ink-soft)',
        mute: 'var(--mute)',
        el: 'var(--el)',
        'el-light': 'var(--el-light)',
      },
      fontFamily: {
        // Barlow Condensed: tiêu đề condensed in hoa kiểu game store, có đủ bộ tiếng Việt.
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'system-ui', 'sans-serif'],
        body: ['"Be Vietnam Pro"', 'system-ui', 'sans-serif'],
      },
      screens: {
        sm: '600px',
        lg: '960px',
      },
      maxWidth: {
        page: '1280px',
      },
    },
  },
  plugins: [],
} satisfies Config;
