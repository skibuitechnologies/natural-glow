/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F8F7F4',
        ink: '#111111',
        gold: {
          DEFAULT: '#D4AF37',
          champagne: '#E8D5AE',
          dark: '#9A7B16',
        },
        accent: {
          rose: '#D94B85',
          purple: '#8055FF',
          lime: '#B8F52B',
          cyan: '#24C8ED',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
