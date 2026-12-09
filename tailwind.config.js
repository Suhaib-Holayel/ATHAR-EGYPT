/** @type {import('tailwindcss').Config} */
export default {
  content: { relative: true, files: ['./index.html', './src/**/*.{js,jsx}'] },
  theme: {
    extend: {
      // Every brand value lives in CSS variables (src/index.css); Tailwind only points at them.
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
        verified: 'rgb(var(--c-verified) / <alpha-value>)',
        hairline: 'rgb(var(--c-hairline) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
      },
      transitionTimingFunction: {
        out: 'var(--ease-out)',
      },
      borderRadius: { sm: '1px', DEFAULT: '2px', md: '2px', lg: '2px', xl: '3px', '2xl': '3px', '3xl': '4px' },
      boxShadow: {
        card: '0 1px 0 rgb(11 31 58 / 0.03)',
        lift: '0 18px 40px -24px rgb(11 31 58 / 0.35)',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out both',
      },
    },
  },
  plugins: [],
};
