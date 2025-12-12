/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563eb', // blue-600
          dark: '#1e40af',     // blue-800
          light: '#3b82f6',    // blue-500
        },
        accent: {
          DEFAULT: '#f97316', // orange-500
          dark: '#ea580c',     // orange-600
          light: '#fb923c',    // orange-400
        },
      },
    },
  },
  plugins: [],
}

