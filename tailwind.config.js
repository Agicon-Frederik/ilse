/** @type {import('tailwindcss').Config} */
export default {
  content: ['./public/**/*.html'],
  theme: {
    extend: {
      colors: {
        'forest': {
          DEFAULT: '#2D5016',
          50: '#F0F7ED',
          100: '#D4E5CC',
          200: '#A8CB99',
          300: '#7CB166',
          400: '#4E8A33',
          500: '#2D5016',
          600: '#244012',
          700: '#1B300D',
          800: '#122009',
          900: '#091004',
        },
        'sage': {
          DEFAULT: '#87A878',
          50: '#F4F7F2',
          100: '#E4EBE0',
          200: '#C9D7C1',
          300: '#AEC3A2',
          400: '#87A878',
          500: '#6B8F5A',
          600: '#557347',
          700: '#405736',
          800: '#2B3B24',
          900: '#151E12',
        },
        'gold': {
          DEFAULT: '#D4A84B',
          50: '#FCF8F0',
          100: '#F7ECDA',
          200: '#EFD9B5',
          300: '#E7C690',
          400: '#D4A84B',
          500: '#C4922E',
          600: '#9D7525',
          700: '#76581C',
          800: '#4F3B13',
          900: '#281E09',
        },
        'charcoal': '#2C3E2D',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
