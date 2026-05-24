/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        navy: { DEFAULT: '#1a1a2e', light: '#16213e', lighter: '#0f3460' },
        gold: { DEFAULT: '#c9a96e', light: '#d4b87a', dark: '#b8943a' },
        warm: { DEFAULT: '#faf8f5', dark: '#e8e4df' }
      },
      fontFamily: {
        serif: ['Noto Serif SC', 'serif'],
        sans: ['Noto Sans SC', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.6s ease-out',
        'count-up': 'countUp 2s ease-out',
        'ring-fill': 'ringFill 1.5s ease-out forwards',
        'pulse-gold': 'pulseGold 2s infinite'
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        pulseGold: { '0%, 100%': { boxShadow: '0 0 0 0 rgba(201, 169, 110, 0.4)' }, '50%': { boxShadow: '0 0 0 15px rgba(201, 169, 110, 0)' } }
      }
    },
  },
  plugins: [],
};
