import type { RequestHandler } from 'express';
import type { Db } from '../db';
import { HttpError } from '../errors';
import { SESSION_COOKIE, findSessionAdmin, type SessionAdmin } from './session';

declare module 'express-serve-static-core' {
  interface Locals {
    admin?: SessionAdmin;
  }
}

/** Hak tulis hanya untuk akun di tabel `admins` dengan sesi yang masih berlaku. */
export function requireAdmin(db: Db): RequestHandler {
  return async (req, res, next) => {
    const cookies = req.cookies as Record<string, string | undefined>;
    const admin = await findSessionAdmin(db, cookies[SESSION_COOKIE]);
    if (!admin) {
      next(new HttpError(401, 'Sesi berakhir. Silakan masuk lagi.'));
      return;
    }
    res.locals.admin = admin;
    next();
  };
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Proteksi CSRF: request yang mengubah data wajib berasal dari situs ini sendiri
 * (header Origin sama dengan `appOrigin`, atau dengan host request bila tidak diatur).
 * Cookie sesi juga `SameSite=Lax` sebagai lapis kedua.
 */
export function sameOriginOnly(appOrigin: string | undefined): RequestHandler {
  return (req, _res, next) => {
    if (SAFE_METHODS.has(req.method)) {
      next();
      return;
    }
    const origin = req.get('origin');
    const expected = appOrigin ?? `${req.protocol}://${req.get('host') ?? ''}`;
    if (!origin || origin !== expected) {
      next(new HttpError(403, 'Permintaan ditolak: asal permintaan tidak dikenal.'));
      return;
    }
    next();
  };
}
