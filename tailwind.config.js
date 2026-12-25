/** Design tokens taken from the reference dashboard. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: '#FF952B', hover: '#EA8019', soft: '#FFF4E8' },
        app: '#F5F6F8',
        ink: { DEFAULT: '#171C3D', muted: '#858995', faint: '#B4B7C0' },
        line: '#E9EBEF',
        ok: { DEFAULT: '#249B70', soft: '#E9F6F1' },
        warn: { DEFAULT: '#D99A28', soft: '#FCF4E3' },
        crit: { DEFAULT: '#DC4C4C', soft: '#FCEDED' },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'Segoe UI', 'Noto Sans Devanagari', 'sans-serif'] },
      borderRadius: { DEFAULT: '6px', lg: '8px' },
      boxShadow: {
        panel: '0 1px 2px rgba(23,28,61,.04), 0 4px 16px rgba(23,28,61,.04)',
        active: '0 6px 14px rgba(255,149,43,.32)',
        pop: '0 10px 30px rgba(23,28,61,.14)',
      },
    },
  },
  plugins: [],
};
