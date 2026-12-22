/** @type {import('tailwindcss').Config} */
export default {
  content: { relative: true, files: ['./index.html', './src/**/*.{js,jsx}'] },
  theme: {
    extend: {
      // Every value lives in CSS variables (src/index.css); Tailwind only points at them.
      // The names are historical: "nile" is the ink, "alabaster" the page, "vault" the black sections.
      colors: {
        alabaster: 'rgb(var(--c-alabaster) / <alpha-value>)',
        nile: {
          DEFAULT: 'rgb(var(--c-nile) / <alpha-value>)',
          800: 'rgb(var(--c-nile-800) / <alpha-value>)',
          700: 'rgb(var(--c-nile-700) / <alpha-value>)',
        },
        vault: 'rgb(var(--c-vault) / <alpha-value>)',
        gold: {
          DEFAULT: 'rgb(var(--c-gold) / <alpha-value>)',
          dark: 'rgb(var(--c-gold-dark) / <alpha-value>)',
          soft: 'rgb(var(--c-gold-soft) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--c-accent) / <alpha-value>)',
          hover: 'rgb(var(--c-accent-hover) / <alpha-value>)',
        },
        link: 'rgb(var(--c-link) / <alpha-value>)',
        verified: 'rgb(var(--c-verified) / <alpha-value>)',
        hairline: 'rgb(var(--c-hairline) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
      },
      // Apple's weights: semibold for emphasis, bold only for the largest type.
      fontWeight: { bold: '600', extrabold: '700' },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },
      // Generous, continuous-feeling corners: 10 for fields, 18 to 28 for tiles, full for buttons.
      borderRadius: { sm: '10px', DEFAULT: '12px', md: '12px', lg: '14px', xl: '18px', '2xl': '22px', '3xl': '28px' },
      boxShadow: {
        card: 'none',
        lift: '0 24px 48px -24px rgb(0 0 0 / 0.28)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(8px) scale(0.98)' }, '100%': { opacity: '1', transform: 'translateY(0) scale(1)' } },
        pageIn: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out both',
        'fade-in': 'fadeIn 0.2s ease-out both',
        rise: 'rise 0.26s cubic-bezier(0.22, 1, 0.36, 1) both',
        'page-in': 'pageIn 0.3s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
    },
  },
  plugins: [],
};
