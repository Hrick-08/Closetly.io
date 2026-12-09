import defaultTheme from 'tailwindcss/defaultTheme';

/**
 * Tailwind is configured against Closetly's existing design tokens
 * (`:root` variables in src/styles/style.css) so new utility-based markup
 * renders in the same palette and typography as the migrated CSS.
 * Preflight is disabled in index.css because the legacy styles rely on
 * browser defaults for headings/lists inside #root.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        cream: '#f8f6f2',
        'cream-dark': '#eeeae3',
        ink: '#171717',
        muted: '#686868',
        brown: '#9a6037',
        'brown-dark': '#70401f',
        line: '#e5e0d8',
      },
      fontFamily: {
        sans: ['"DM Sans"', ...defaultTheme.fontFamily.sans],
        display: ['"Playfair Display"', ...defaultTheme.fontFamily.serif],
      },
      borderRadius: {
        cl: '14px',
      },
      boxShadow: {
        card: '0 20px 60px rgba(40, 25, 15, 0.06)',
      },
    },
  },
  plugins: [],
};
