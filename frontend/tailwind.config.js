/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        space: {
          950: '#030712',
          900: '#060c1f',
          850: '#0b132b',
          800: '#0f172a',
        },
        neon: {
          cyan: '#22d3ee',
          blue: '#3b82f6',
          purple: '#a855f7',
          violet: '#7c3aed',
        },
      },
      boxShadow: {
        glow: '0 0 30px -5px rgba(56, 189, 248, 0.25), 0 0 50px -15px rgba(168, 85, 247, 0.25)',
        'glow-sm': '0 0 18px -4px rgba(34, 211, 238, 0.28)',
      },
      backgroundImage: {
        'grid-pattern':
          'linear-gradient(to right, rgba(56, 189, 248, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(168, 85, 247, 0.06) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
