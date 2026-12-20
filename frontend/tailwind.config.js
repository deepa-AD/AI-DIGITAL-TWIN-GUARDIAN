/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        guardian: {
          light: '#38BDF8',
          DEFAULT: '#0EA5E9',
          dark: '#0369A1',
        }
      }
    },
  },
  plugins: [],
}
