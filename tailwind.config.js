/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF7F0',
        sand: '#F0E4D0',
        forest: {
          DEFAULT: '#1F3D2B',
          deep: '#17301F'
        },
        terracotta: {
          DEFAULT: '#A34A28',
          dark: '#85391C'
        },
        ink: '#202B23',
        muted: '#5E6A60'
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Figtree', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      opacity: {
        12: '0.12',
        15: '0.15'
      }
    }
  },
  plugins: []
};
