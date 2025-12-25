/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: 'var(--text-primary)', // Replaces static green
        'neon-red': '#ff0055',
        'bg-dark': 'var(--bg-primary)',
        egg: 'var(--egg-bg)',
      },
      borderColor: {
        neon: 'var(--border-color)',
      },
      fontFamily: {
        vt323: ['"VT323"', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 10px #33ff00',
        'neon-hover': '0 0 25px rgba(51, 255, 0, 0.6)',
      },
      animation: {
        bounce: 'bounce 1s infinite',
      }
    },
  },
  plugins: [],
}
