import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: '#F5B800',
        navy: {
          900: '#0B1F3A',
          800: '#13294B',
          700: '#1E3A5F',
          500: '#3D5A85',
        },
        neutral: {
          100: '#F4F5F7',
          200: '#E5E7EB',
          300: '#D9D9D9',
          500: '#6B7280',
        },
        status: {
          open: '#166534',
          soon: '#8A6A00',
          closed: '#7F1D1D',
        },
      },
      fontFamily: {
        sans: ['"Google Sans"', ...defaultTheme.fontFamily.sans],
      },
      backgroundImage: {
        // Gradien footer sesuai mockup: navy sangat gelap (kiri) → navy-500 (kanan).
        'footer-gradient': 'linear-gradient(100deg, #111B2B 0%, #1F3350 45%, #3D5A85 100%)',
      },
      maxWidth: {
        page: '1920px',
      },
    },
  },
  plugins: [],
} satisfies Config;
