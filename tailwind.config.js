/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1f3a',
        royal: '#155eef',
        mist: '#f5f7fb',
        cyan: '#06b6d4',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['Space Grotesk', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 20px 60px rgba(11, 31, 58, 0.10)',
      },
    },
  },
  plugins: [],
}
