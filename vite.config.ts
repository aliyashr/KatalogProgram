/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Library besar dipisah agar bisa di-cache browser terlepas dari perubahan kode aplikasi.
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    // Tes unit & komponen saja; tes E2E (e2e/*.spec.ts) dijalankan Playwright.
    include: ['src/**/*.test.{ts,tsx}'],
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    // Test form admin (banyak interaksi userEvent) bisa melewati 5 dtk saat mesin sibuk.
    testTimeout: 15000,
    // Nilai dummy agar test tidak bergantung pada (atau menyentuh) project Supabase asli.
    env: {
      VITE_SUPABASE_URL: 'http://localhost:54321',
      VITE_SUPABASE_ANON_KEY: 'test-anon-key',
    },
  },
});
