/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a5b9fc',
          400: '#8093f8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
        },
        surface: {
          900: '#0a0a0f',
          800: '#0f0f17',
          700: '#14141f',
          600: '#1a1a2e',
          500: '#21213a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      animation: {
        // Chat
        'bubble-in':     'bubbleIn 0.3s ease forwards',
        'dot-bounce':    'dotBounce 1.2s ease-in-out infinite',
        // Page load
        'fade-up':       'fadeUp 0.6s cubic-bezier(0.16,1,0.3,1) forwards',
        'fade-in':       'fadeIn 0.5s ease forwards',
        // Ambient / background
        'float-slow':    'floatSlow 8s ease-in-out infinite',
        'float-slower':  'floatSlower 12s ease-in-out infinite',
        'float-alt':     'floatAlt 10s ease-in-out infinite',
        'grid-drift':    'gridDrift 30s linear infinite',
        'glow-pulse':    'glowPulse 4s ease-in-out infinite',
        // Card / interaction
        'shimmer':       'shimmer 1.8s linear infinite',
        'line-draw':     'lineDraw 1.4s cubic-bezier(0.16,1,0.3,1) forwards',
        // Spin for decorative elements
        'spin-slow':     'spinSlow 24s linear infinite',
      },
      keyframes: {
        // Chat bubbles
        bubbleIn: {
          '0%':   { opacity: '0', transform: 'translateY(8px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        dotBounce: {
          '0%, 80%, 100%': { transform: 'scale(0.6)', opacity: '0.4' },
          '40%':           { transform: 'scale(1)',   opacity: '1'   },
        },
        // Reveal
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)'    },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        // Floating orbs
        floatSlow: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '33%':      { transform: 'translate(-18px, -14px)' },
          '66%':      { transform: 'translate(12px, 10px)'  },
        },
        floatSlower: {
          '0%, 100%': { transform: 'translate(0, 0)'         },
          '50%':      { transform: 'translate(20px, -22px)'  },
        },
        floatAlt: {
          '0%, 100%': { transform: 'translate(0, 0)'         },
          '40%':      { transform: 'translate(-14px, 16px)'  },
          '80%':      { transform: 'translate(10px, -8px)'   },
        },
        gridDrift: {
          '0%':   { backgroundPosition: '0 0'     },
          '100%': { backgroundPosition: '32px 32px' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.35' },
          '50%':      { opacity: '0.7'  },
        },
        // Shimmer for loading / hover
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0'  },
        },
        // Timeline line
        lineDraw: {
          '0%':   { height: '0%',    opacity: '0' },
          '10%':  {                  opacity: '1' },
          '100%': { height: '100%',  opacity: '1' },
        },
        spinSlow: {
          '0%':   { transform: 'rotate(0deg)'   },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
};
