/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        cream: '#F8F4E8',
        card: '#FFFDF7',
        ink: '#202020',
        lime: '#B8F36B',
        coral: '#FF8B70',
        sun: '#FFD65A',
      },
      boxShadow: {
        brutal: '4px 4px 0px #202020',
        'brutal-sm': '2px 2px 0px #202020',
      },
    },
  },
  plugins: [],
};
