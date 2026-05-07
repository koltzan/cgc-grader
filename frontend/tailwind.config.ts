import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FFF8E7',
        ink: '#0A0A0A',
        'pow-yellow': '#FFD93D',
        'pow-red': '#E63946',
        'pow-blue': '#1D4ED8',
        'pow-pink': '#FF6BB1',
      },
      fontFamily: {
        display: ['Bangers', 'Impact', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        pow: '4px 4px 0 0 #0A0A0A',
        'pow-sm': '2px 2px 0 0 #0A0A0A',
        'pow-lg': '6px 6px 0 0 #0A0A0A',
      },
      borderWidth: {
        '3': '3px',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.4s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
