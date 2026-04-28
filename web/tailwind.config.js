/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      colors: {
        accent: { DEFAULT: '#7c5cfc', light: '#9b7dff', bg: 'rgba(124,92,252,0.12)' },
        surface: { DEFAULT: '#1e1e2a', 2: '#252535', 3: '#2d2d40' },
        border: { DEFAULT: '#2a2a3a', 2: '#3a3a50' },
      },
      animation: {
        'slide-in': 'slideIn 0.25s ease forwards',
        'fade-in': 'fadeIn 0.2s ease forwards',
        'modal-in': 'modalIn 0.25s ease forwards',
        'pulse-soft': 'pulseSoft 2s ease infinite',
      },
      keyframes: {
        slideIn: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        modalIn: { from: { opacity: 0, transform: 'scale(0.96) translateY(8px)' }, to: { opacity: 1, transform: 'scale(1) translateY(0)' } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.5 } },
      }
    }
  },
  plugins: []
}
