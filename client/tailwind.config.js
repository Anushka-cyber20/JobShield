/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#090C0F',
          900: '#0D1116',
          850: '#12161C',
          800: '#171C24',
          750: '#1E242E',
        },
        limeaccent: {
          DEFAULT: '#D2FF28',
          hover: '#C4F01E',
          soft: 'rgba(210, 255, 40, 0.14)',
        },
      },
      boxShadow: {
        lime: '0 0 32px -10px rgba(210, 255, 40, 0.35)',
        panel: '0 10px 30px -15px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
