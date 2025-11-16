/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        sans: ['InterVariable', 'system-ui', 'sans-serif'],
        inter: ['InterVariable', 'system-ui', 'sans-serif'],
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      colors: {
        // Light Mode
        light: {
          background: '#f7fafc',
          card: '#ffffff',
          text: '#1A1A1A',
          textSecondary: '#6C757D',
          border: '#DEE2E6',
          header: '#1a1e21',
        },
        // Dark Mode
        dark: {
          background: '#0A1628',
          card: '#1C2E4A',
          text: '#FFFFFF',
          textSecondary: '#95A5A6',
          border: '#34495E',
          header: '#0b090d',
        },
        // Couleurs communes
        primary: '#2ECC71',
        secondary: '#E74C3C',
        success: '#27AE60',
        warning: '#F39C12',
        danger: '#E74C3C',
      },
    },
  },
  plugins: [
    'prettier-plugin-tailwindcss',
  ],
}