/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // near-black cinematic base
        base: '#05070A',
        base2: '#080B11',
        surface: '#0B1018',
        elevated: '#0F1621',
        line: 'rgba(255,255,255,0.08)',
        // teal + electric-blue accent system
        teal: '#2DD4BF',
        'teal-deep': '#14B8A6',
        electric: '#38BDF8',
        glow: '#22E0C8',
        ink: '#E8EEF5',
        mut: '#8A97A8',
        'mut-2': '#5A6677',
        good: '#34D399',
        bad: '#FB7185',
        warn: '#FBBF24',
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"Inter Variable"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 1px 0 0 rgba(255,255,255,0.06) inset, 0 20px 50px -20px rgba(0,0,0,0.8)',
        glow: '0 0 0 1px rgba(45,212,191,0.25), 0 10px 40px -8px rgba(45,212,191,0.35)',
        lift: '0 30px 80px -30px rgba(0,0,0,0.9)',
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
      },
      keyframes: {
        'aur-a': { '0%,100%': { transform: 'translate(0,0) scale(1)' }, '50%': { transform: 'translate(8%,10%) scale(1.15)' } },
        'aur-b': { '0%,100%': { transform: 'translate(0,0) scale(1.1)' }, '50%': { transform: 'translate(-10%,6%) scale(.9)' } },
        'aur-c': { '0%,100%': { transform: 'translate(0,0)' }, '50%': { transform: 'translate(6%,-10%) scale(1.2)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        'aur-a': 'aur-a 18s ease-in-out infinite',
        'aur-b': 'aur-b 22s ease-in-out infinite',
        'aur-c': 'aur-c 26s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        marquee: 'marquee 32s linear infinite',
      },
    },
  },
  plugins: [],
};
