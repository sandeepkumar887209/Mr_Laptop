/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        // Deep Maroon Theme (#550000)
        primary: {
          50: '#fdf2f2',
          100: '#fae1e1',
          200: '#f4c8c8',
          300: '#efa2a2',
          400: '#e57070',
          500: '#d84545',
          600: '#c12b2b',
          700: '#a22121',
          800: '#871d1d',
          900: '#550000', // Base Maroon
          950: '#3b0000', // Deepest Maroon
        },
        // Gold / Amber Accent
        accent: {
          50: '#fffbf0',
          100: '#fef3c7',
          200: '#fde58a',
          300: '#fcd24d',
          400: '#fbbf24',
          500: '#f59e0b', // Base amber
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      },
      boxShadow: {
        'glow': '0 0 20px rgba(245, 158, 11, 0.5)',
      }
    },
  },
  plugins: [],
}
