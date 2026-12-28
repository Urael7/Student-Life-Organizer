const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{ts,tsx}'],
  // Hover styles stick after a tap on touch screens, so use them only with a mouse.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    // Replaces Tailwind's palette: a colour outside the design system does not exist.
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      ...Object.fromEntries(
        [
          'canvas', 'surface', 'subtle', 'line', 'line-strong', 'ink', 'muted',
          'brand', 'brand-hover', 'on-brand', 'brand-soft',
          'warn', 'warn-fill', 'warn-soft', 'danger', 'danger-soft', 'info', 'info-soft',
        ].map((name) => [name, token(name)])
      ),
    },
    extend: {
      fontFamily: {
        sans: ['"Figtree Variable"', '"Noto Sans Ethiopic Variable"', 'system-ui', 'sans-serif'],
        display: [
          '"Bricolage Grotesque Variable"', '"Noto Sans Ethiopic Variable"', 'system-ui', 'sans-serif',
        ],
      },
      spacing: { 11: '2.75rem' },
      minHeight: { 11: '2.75rem' },
      keyframes: {
        'dialog-in': { from: { opacity: '0', transform: 'translateY(0.5rem) scale(0.98)' } },
        'drawer-in': { from: { transform: 'translateX(-100%)' } },
        'toast-in': { from: { opacity: '0', transform: 'translateY(1rem)' } },
        'place-in': { from: { opacity: '0', transform: 'translateY(-1.25rem)' } },
        shimmer: { '50%': { opacity: '0.5' } },
      },
      animation: {
        'dialog-in': 'dialog-in 0.18s ease-out',
        'drawer-in': 'drawer-in 0.22s ease-out',
        'toast-in': 'toast-in 0.2s ease-out',
        'place-in': 'place-in 0.45s cubic-bezier(0.2, 0.8, 0.2, 1) backwards',
        shimmer: 'shimmer 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
