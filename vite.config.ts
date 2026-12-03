/// <reference types="vitest/config" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Backend Express (npm run dev:server) melayani /api dan /uploads; Vite meneruskannya saat dev.
  // Port mengikuti PORT di .env (sama dengan yang dipakai server) agar bisa diganti bila 3000 terpakai.
  const port = loadEnv(mode, process.cwd(), '').PORT || '3000';
  // changeOrigin: false agar header Host tetap localhost:5173 dan cocok dengan Origin (cek CSRF server).
  const API_TARGET = { target: `http://localhost:${port}`, changeOrigin: false };

  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api': API_TARGET,
        '/uploads': API_TARGET,
      },
    },
    build: {
      rollupOptions: {
        output: {
          // Library besar dipisah agar bisa di-cache browser terlepas dari perubahan kode aplikasi.
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            query: ['@tanstack/react-query'],
          },
        },
      },
    },
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'web',
            environment: 'jsdom',
            // Tes unit & komponen saja; tes E2E (e2e/*.spec.ts) dijalankan Playwright.
            include: ['src/**/*.test.{ts,tsx}'],
            globals: true,
            setupFiles: ['./src/test/setup.ts'],
            css: false,
            // Test form admin (banyak interaksi userEvent) bisa melewati 5 dtk saat mesin sibuk.
            testTimeout: 15000,
          },
        },
        {
          test: {
            name: 'server',
            environment: 'node',
            include: ['server/**/*.test.ts'],
            // Database tes (.env.test) di-reset sekali, lalu file tes berjalan berurutan
            // karena berbagi database yang sama.
            globalSetup: ['./server/test/globalSetup.ts'],
            pool: 'forks',
            poolOptions: { forks: { singleFork: true } },
            testTimeout: 30000,
            hookTimeout: 60000,
          },
        },
      ],
    },
  };
});
