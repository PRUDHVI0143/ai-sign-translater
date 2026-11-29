/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: 'var(--gb-bg)',
          card: 'var(--gb-card)',
          border: 'var(--gb-border)',
          neon: 'var(--gb-neon)',
          cyan: 'var(--gb-cyan)',
          amber: 'var(--gb-amber)',
          danger: 'var(--gb-danger)'
        }
      },
      animation: {
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 4px 12px rgba(5, 150, 105, 0.10)' },
          '100%': { boxShadow: '0 6px 20px rgba(249, 115, 22, 0.16)' },
        }
      }
    },
  },
  plugins: [],
}
