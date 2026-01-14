
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        probashi: {
          light: '#3385cc',
          DEFAULT: '#0059b3',
          dark: '#003d7a',
          accent: '#2ecc71',
        },
        primary: '#0059b3',
        secondary: '#2ecc71',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      }
    },
  },
  plugins: [],
}
