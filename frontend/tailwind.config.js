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
        brand: {
          50: '#f4f7fb',
          100: '#e8eff7',
          200: '#cbdbe9',
          300: '#9ebdcf',
          400: '#6997b8',
          500: '#46799f',
          600: '#355f82',
          700: '#2b4d6a',
          800: '#264259',
          900: '#22384a',
          950: '#172533',
        },
        slate: {
          950: '#0b0f19', // Premium deep dark theme background
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
