import type { Config } from 'tailwindcss';
import defaultTheme from 'tailwindcss/defaultTheme';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: '#F5B800',
        // Latar lembut bernada gold (kartu kelompok TKT di beranda); teks di atasnya navy.
        'gold-soft': '#FEF6DC',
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
          // Latar lembut untuk chip status (teks memakai warna status di atas).
          'open-soft': '#DCFCE7',
          'soon-soft': '#FEF9E7',
          'closed-soft': '#FEE2E2',
        },
        // Sel tabel TKT yang termasuk rentang program.
        tkt: {
          range: '#E6ECF5',
          // Sel rentang saat baris tabel disorot.
          'range-hover': '#D3DDEC',
          // Lingkaran centang di tabel TKT: entry hijau tua lembut (centang putih ≈ 5.3:1),
          // TKT antara hijau muda lembut dengan centang hijau tua; target tetap navy-900.
          entry: '#3B7A57',
          mid: '#CDEBD7',
          'mid-ink': '#2F6B4A',
        },
        // Galat form/aksi admin (terpisah dari status pendaftaran). Kontras #B91C1C di putih ≈ 6.5:1.
        danger: {
          DEFAULT: '#B91C1C',
          soft: '#FEF2F2',
        },
      },
      fontFamily: {
        sans: ['"Google Sans"', ...defaultTheme.fontFamily.sans],
      },
      backgroundImage: {
        // Gradien footer sesuai mockup: navy sangat gelap (kiri) → navy-500 (kanan).
        'footer-gradient': 'linear-gradient(100deg, #111B2B 0%, #1F3350 45%, #3D5A85 100%)',
      },
      boxShadow: {
        // Bayangan tipis bernada navy untuk kartu admin di atas latar putih.
        card: '0 1px 3px rgba(11, 31, 58, 0.08), 0 1px 2px rgba(11, 31, 58, 0.04)',
        // Bayangan panel halaman detail agar tiap bagian terpisah jelas dari latar.
        panel: '0 6px 20px rgba(11, 31, 58, 0.08), 0 1px 3px rgba(11, 31, 58, 0.06)',
        // Kartu yang disorot: sedikit terangkat.
        lift: '0 14px 30px rgba(11, 31, 58, 0.12), 0 2px 6px rgba(11, 31, 58, 0.06)',
      },
      // Animasi masuk; semuanya dimatikan oleh prefers-reduced-motion di index.css.
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(28px)', filter: 'blur(6px)' },
          to: { opacity: '1', transform: 'none', filter: 'none' },
        },
        fade: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        pop: {
          from: { opacity: '0', transform: 'translateY(40px) scale(0.92)' },
          to: { opacity: '1', transform: 'none' },
        },
        drop: {
          from: { opacity: '0', transform: 'translateY(-12px)' },
          to: { opacity: '1', transform: 'none' },
        },
        check: {
          from: { opacity: '0', transform: 'scale(0.3) rotate(-25deg)' },
          to: { opacity: '1', transform: 'none' },
        },
        slide: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        // Halaman baru & butir daftar (dipakai dengan jeda bertingkat lewat `stagger()`).
        rise: 'rise 750ms cubic-bezier(0.16, 1, 0.3, 1) backwards',
        fade: 'fade 400ms ease-out backwards',
        // Panel modal: sedikit memantul di akhir.
        pop: 'pop 600ms cubic-bezier(0.34, 1.45, 0.64, 1) backwards',
        drop: 'drop 350ms cubic-bezier(0.16, 1, 0.3, 1) backwards',
        // Centang TKT muncul satu per satu.
        check: 'check 500ms cubic-bezier(0.34, 1.6, 0.64, 1) backwards',
        // Baris yang masuk dari kiri (daftar level TKT di beranda).
        slide: 'slide 600ms cubic-bezier(0.16, 1, 0.3, 1) backwards',
      },
      maxWidth: {
        page: '1920px',
      },
    },
  },
  plugins: [],
} satisfies Config;
