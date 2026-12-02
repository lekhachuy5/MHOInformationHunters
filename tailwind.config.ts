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
        bar: 'var(--bar)',
        line: 'var(--line)',
        'line-soft': 'var(--line-soft)',
        brass: 'var(--brass)',
        'brass-light': 'var(--brass-light)',
        ink: 'var(--ink)',
        'ink-strong': 'var(--ink-strong)',
        'ink-soft': 'var(--ink-soft)',
        mute: 'var(--mute)',
        el: 'var(--el)',
        'el-light': 'var(--el-light)',
      },
      fontFamily: {
        // Alegreya SC: chữ khắc cổ điển, có đủ bộ tiếng Việt (Cinzel không có).
        display: ['"Alegreya SC"', 'Georgia', 'serif'],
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
