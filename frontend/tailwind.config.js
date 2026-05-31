/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#020617', // Very deep black/blue
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
        },
        primary: {
          400: '#60A5FA',
          500: '#3B82F6', // Blue
          600: '#2563EB',
        },
        accent: {
          400: '#A78BFA',
          500: '#8B5CF6', // Purple
          600: '#7C3AED',
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
      }
    },
  },
  plugins: [],
}
