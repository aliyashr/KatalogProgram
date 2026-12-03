import 'dotenv/config';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createApp } from './app';
import { createDb } from './db';
import { loadEnv } from './env';

const env = loadEnv();
const db = createDb(env.DATABASE_URL);

// Build produksi: SPA ada di ./dist (hasil `vite build`). Saat dev, SPA disajikan Vite.
const distDir = path.resolve('dist');
const staticDir = existsSync(path.join(distDir, 'index.html')) ? distDir : undefined;

const app = createApp({ db, env, staticDir });

const server = app.listen(env.PORT, () => {
  console.log(
    `Server berjalan di http://localhost:${env.PORT}` +
      (staticDir ? '' : ' (API saja; jalankan `npm run dev` untuk frontend)'),
  );
});

function shutdown(signal: string): void {
  console.log(`${signal} diterima, menutup server…`);
  server.close(() => {
    void db.$disconnect().finally(() => process.exit(0));
  });
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
