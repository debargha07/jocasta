import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      ink: '#000000',
      'ink-soft': '#080808',
      midnight: '#000336',
      navy: '#080838',
      indigo: '#181858',
      cobalt: '#313F7E',
      periwinkle: '#737FAF',
      mist: '#B0BCE4',
      lavender: '#D8D8F8',
      white: '#FFFFFF',
    },
    extend: {
      fontFamily: {
        display: ['"Cinzel"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'mist-glow': '0 0 24px rgba(176, 188, 228, 0.22)',
        'mist-glow-sm': '0 0 12px rgba(176, 188, 228, 0.16)',
        'cobalt-glow': '0 0 28px rgba(49, 63, 126, 0.45)',
      },
      keyframes: {
        'hero-float': {
          '0%, 100%': { transform: 'translateY(-8px)' },
          '50%': { transform: 'translateY(8px)' },
        },
        'ray-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'ray-spin-reverse': {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
      },
      animation: {
        'hero-float': 'hero-float 8s ease-in-out infinite',
        'ray-spin': 'ray-spin 18s linear infinite',
        'ray-spin-reverse': 'ray-spin-reverse 26s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;

