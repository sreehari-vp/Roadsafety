/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enables theme switching via class
  theme: {
    extend: {
      colors: {
        // Dark Theme Colors
        dark: {
          bg: '#0D1117',
          sidebar: '#161B22',
          card: '#1C2128',
          accent: '#2EA043',
          border: '#30363D',
          text: '#E6EDF3',
          textMuted: '#8B949E'
        },
        // Light Theme Colors
        light: {
          bg: '#F6F8FA',
          sidebar: '#FFFFFF',
          card: '#FFFFFF',
          accent: '#2DA44E',
          border: '#D0D7DE',
          text: '#24292F',
          textMuted: '#57606A'
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(0, 0, 0, 0.3)',
        'premium-light': '0 4px 20px -2px rgba(0, 0, 0, 0.08)',
        'glow': '0 0 15px rgba(46, 160, 67, 0.4)',
      }
    },
  },
  plugins: [],
}
