/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./app/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      colors: {
        ink: '#0a0a0f',
        panel: '#13131c',
        edge: '#23232f',
        muted: '#6b6b80',
        accent: '#e8ff3a',
        accent2: '#7c5cff',
        success: '#3ae8a0',
        danger: '#ff5c7c',
        warn: '#ffb23a',
      },
    },
  },
  plugins: [],
};
