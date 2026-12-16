/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        orbit: {
          bg: '#0c0c10',
          surface: '#131319',
          panel: '#181820',
          elevated: '#20202b',
          border: '#2a2a38',
          'border-subtle': '#20202b',
          text: '#ececf2',
          muted: '#9494a8',
          dim: '#646478',
          accent: '#8b5cf6',
          'accent-hover': '#9d74f7',
          'accent-soft': 'rgba(139, 92, 246, 0.14)',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Segoe UI',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'sans-serif',
        ],
        mono: ['JetBrains Mono', 'Cascadia Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
