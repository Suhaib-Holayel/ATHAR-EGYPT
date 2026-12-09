/** @type {import('tailwindcss').Config} */
export default {
  content: { relative: true, files: ['./index.html', './src/**/*.{js,jsx}'] },
  theme: {
    extend: {
      colors: {
        alabaster: '#FAF9F6',
        nile: {
          DEFAULT: '#0B1F3A',
          800: '#132B4D',
          700: '#1C3A63',
        },
        gold: {
          DEFAULT: '#C59B27',
          dark: '#8A6A14',
          soft: '#F6EFD9',
        },
        verified: '#059669',
        hairline: '#E5E7EB',
      },
      fontFamily: {
        sans: ['Cairo', 'system-ui', 'sans-serif'],
        display: ['Amiri', 'Cairo', 'serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,31,58,0.04), 0 8px 24px -12px rgba(11,31,58,0.12)',
        lift: '0 2px 4px rgba(11,31,58,0.06), 0 24px 48px -16px rgba(11,31,58,0.22)',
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
