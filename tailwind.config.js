/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Cinzel Decorative"', 'serif'],
        body: ['"Rajdhani"', 'sans-serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
      },
      colors: {
        beast: {
          bg: '#0a0a0f',
          panel: '#111118',
          border: '#1e1e2e',
          accent: '#7c3aed',
          gold: '#f59e0b',
          fire: '#ef4444',
          water: '#3b82f6',
          earth: '#84cc16',
          air: '#e2e8f0',
          legendary: '#f59e0b',
          epic: '#a855f7',
          rare: '#3b82f6',
          common: '#6b7280',
        },
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'attack': 'attack 0.5s ease-out',
        'shake': 'shake 0.4s ease-in-out',
        'xp-fill': 'xpFill 1s ease-out forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(124,58,237,0.3)' },
          '50%': { boxShadow: '0 0 30px rgba(124,58,237,0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        attack: {
          '0%': { transform: 'translateX(0)' },
          '30%': { transform: 'translateX(40px) scale(1.1)' },
          '60%': { transform: 'translateX(-10px)' },
          '100%': { transform: 'translateX(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-8px)' },
          '40%': { transform: 'translateX(8px)' },
          '60%': { transform: 'translateX(-5px)' },
          '80%': { transform: 'translateX(5px)' },
        },
        xpFill: {
          '0%': { width: '0%' },
          '100%': { width: 'var(--xp-width)' },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(124,58,237,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(124,58,237,0.05) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
}
