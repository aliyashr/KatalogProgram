import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db';
import { HttpError } from '../errors';
import { getDummyHash, verifyPassword } from '../auth/password';
import type { LoginLimiter } from '../auth/rateLimit';
import {
  SESSION_COOKIE,
  createSession,
  deleteSession,
  findSessionAdmin,
  sessionCookieOptions,
} from '../auth/session';

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(320),
  password: z.string().min(1).max(1000),
});

const INVALID = 'Email atau kata sandi salah.';

export function authRoutes(
  db: Db,
  opts: { secureCookies: boolean; limiter: LoginLimiter },
): Router {
  const r = Router();
  const readToken = (cookies: unknown): string | undefined =>
    (cookies as Record<string, string | undefined>)[SESSION_COOKIE];

  r.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, 'Isi email dan kata sandi dengan benar.');
    const { email, password } = parsed.data;

    // Dua kunci: per email (melindungi akun) dan per IP (membatasi penebakan banyak email).
    const keys = [`email:${email}`, `ip:${req.ip ?? ''}`];
    const wait = Math.max(...keys.map((k) => opts.limiter.retryAfter(k)));
    if (wait > 0) {
      res.setHeader('Retry-After', String(wait));
      throw new HttpError(
        429,
        `Terlalu banyak percobaan masuk. Coba lagi dalam ${Math.ceil(wait / 60)} menit.`,
      );
    }

    const admin = await db.admin.findUnique({ where: { email } });
    const ok = await verifyPassword(admin?.password_hash ?? (await getDummyHash()), password);
    if (!admin || !ok) {
      keys.forEach((k) => opts.limiter.fail(k));
      throw new HttpError(401, INVALID);
    }
    opts.limiter.reset(`email:${email}`);

    const token = await createSession(db, admin.id);
    res.cookie(SESSION_COOKIE, token, sessionCookieOptions(opts.secureCookies));
    res.json({ email: admin.email });
  });

  r.post('/logout', async (req, res) => {
    await deleteSession(db, readToken(req.cookies));
    // clearCookie menolak opsi maxAge, jadi atribut lain disalin tanpa maxAge.
    const { httpOnly, sameSite, secure, path } = sessionCookieOptions(opts.secureCookies);
    res.clearCookie(SESSION_COOKIE, { httpOnly, sameSite, secure, path });
    res.status(204).end();
  });

  r.get('/me', async (req, res) => {
    const admin = await findSessionAdmin(db, readToken(req.cookies));
    if (!admin) throw new HttpError(401, 'Belum masuk.');
    res.json({ email: admin.email });
  });

  return r;
}
