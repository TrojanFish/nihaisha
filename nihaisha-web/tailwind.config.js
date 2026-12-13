/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cinnabar: {
          50: '#fdf3f2',
          100: '#fbe4e2',
          500: '#c84b31',
          600: '#b9382c',
          700: '#9b2c22',
        },
        paper: {
          50: '#FAF8F5',
          100: '#F5EFE6',
          200: '#E8DFD1',
          300: '#D5C7B3',
          800: '#2A2421',
          900: '#1D1917',
        },
        ink: {
          50: '#f8fafc',
          100: '#f1f5f9',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
        },
        bamboo: {
          600: '#2e7d32',
          700: '#1b5e20',
        }
      },
      fontFamily: {
        serif: [
          '"Noto Serif SC"',
          '"Source Han Serif SC"',
          '"Songti SC"',
          '"STSong"',
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Microsoft YaHei"',
          'serif',
        ],
        sans: [
          '"Noto Sans SC"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
        mono: [
          '"IBM Plex Mono"',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      }
    },
  },
  plugins: [],
}
