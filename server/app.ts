import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { type Express } from 'express';
import helmet from 'helmet';
import type { Db } from './db';
import type { Env } from './env';
import { HttpError, errorHandler } from './errors';
import { requireAdmin, sameOriginOnly } from './auth/middleware';
import { LoginLimiter } from './auth/rateLimit';
import { adminRoutes } from './routes/admin';
import { authRoutes } from './routes/auth';
import { GUIDES_SUBDIR, guideRoutes } from './routes/guides';
import { publicRoutes } from './routes/public';

export interface AppOptions {
  db: Db;
  env: Pick<Env, 'NODE_ENV' | 'UPLOAD_DIR' | 'APP_ORIGIN' | 'TRUST_PROXY'>;
  /** Folder hasil `vite build`. Kosong = tidak menyajikan SPA (dev memakai Vite, tes tidak perlu). */
  staticDir?: string;
  limiter?: LoginLimiter;
}

export function createApp({ db, env, staticDir, limiter }: AppOptions): Express {
  const app = express();
  app.disable('x-powered-by');
  if (env.TRUST_PROXY) app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          // Google Sans dari Google Fonts (lihat index.html).
          styleSrc: ["'self'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'none'"],
          upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
        },
      },
      // Tanpa HSTS di dev (http://localhost).
      strictTransportSecurity: env.NODE_ENV === 'production',
    }),
  );

  // ---- API ---------------------------------------------------------------
  const api = express.Router();
  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  api.use(sameOriginOnly(env.APP_ORIGIN));
  api.use(express.json({ limit: '1mb' }));
  api.use(cookieParser());

  api.use(publicRoutes(db));
  api.use(
    '/auth',
    authRoutes(db, {
      secureCookies: env.NODE_ENV === 'production',
      limiter: limiter ?? new LoginLimiter(5, 15 * 60 * 1000),
    }),
  );
  api.use('/admin', requireAdmin(db), adminRoutes(db), guideRoutes(env.UPLOAD_DIR));
  api.use(() => {
    throw new HttpError(404, 'Endpoint tidak ditemukan.');
  });
  app.use('/api', api);

  // ---- File unggahan (Panduan PDF) ---------------------------------------
  app.use(
    `/uploads/${GUIDES_SUBDIR}`,
    express.static(path.resolve(env.UPLOAD_DIR, GUIDES_SUBDIR), {
      dotfiles: 'deny',
      index: false,
      fallthrough: false,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=86400');
      },
    }),
  );

  // ---- SPA ---------------------------------------------------------------
  if (staticDir) {
    const root = path.resolve(staticDir);
    app.use(
      express.static(root, {
        index: false,
        setHeaders: (res, filePath) => {
          // Aset Vite ber-hash aman di-cache lama; index.html selalu dicek ulang.
          if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      }),
    );
    app.get('/{*splat}', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(root, 'index.html'));
    });
  }

  app.use(errorHandler);
  return app;
}
