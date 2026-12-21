/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#05070d',
        navy: '#0a1224',
        steel: '#111c33',
        electric: '#1f6bff',
        cyan: '#29d3ff',
      },
      fontFamily: {
        display: ['"Segoe UI"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(41, 211, 255, 0.45)',
      },
    },
  },
  plugins: [],
};
