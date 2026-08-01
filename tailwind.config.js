/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        soft: '0 20px 60px rgba(15, 23, 42, 0.08)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.12), inset 0 1px 1px 0 rgba(255, 255, 255, 0.25)',
        'glass-hover': '0 20px 40px -15px rgba(14, 165, 233, 0.25), inset 0 1px 1px 0 rgba(255, 255, 255, 0.35)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.45), inset 0 1px 1px 0 rgba(255, 255, 255, 0.1)',
        'glass-glow-cyan': '0 0 35px -5px rgba(14, 165, 233, 0.35)',
        'glass-glow-purple': '0 0 35px -5px rgba(168, 85, 247, 0.35)',
      },
      colors: {
        surface: '#f8fafc',
        card: '#ffffff',
        glass: {
          light: 'rgba(255, 255, 255, 0.65)',
          dark: 'rgba(15, 23, 42, 0.70)',
          borderLight: 'rgba(255, 255, 255, 0.4)',
          borderDark: 'rgba(255, 255, 255, 0.1)',
        },
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
};

