import { createHash, randomBytes } from 'node:crypto';
import type { CookieOptions } from 'express';
import type { Db } from '../db';

export const SESSION_COOKIE = 'sid';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

/** Token di cookie tidak disimpan mentah: DB hanya menyimpan hash-nya. */
const hashToken = (token: string): string => createHash('sha256').update(token).digest('hex');

export interface SessionAdmin {
  id: string;
  email: string;
}

export function sessionCookieOptions(secure: boolean): CookieOptions {
  return { httpOnly: true, sameSite: 'lax', secure, path: '/', maxAge: SESSION_TTL_MS };
}

export async function createSession(db: Db, adminId: string): Promise<string> {
  const token = randomBytes(32).toString('base64url');
  await db.session.create({
    data: {
      id: hashToken(token),
      admin_id: adminId,
      expires_at: new Date(Date.now() + SESSION_TTL_MS),
    },
  });
  // Bersihkan sesi kedaluwarsa sesekali agar tabel tidak menumpuk.
  await db.session.deleteMany({ where: { expires_at: { lt: new Date() } } });
  return token;
}

export async function findSessionAdmin(
  db: Db,
  token: string | undefined,
): Promise<SessionAdmin | null> {
  if (!token || token.length > 200) return null;
  const session = await db.session.findUnique({
    where: { id: hashToken(token) },
    include: { admin: { select: { id: true, email: true } } },
  });
  if (!session) return null;
  if (session.expires_at.getTime() <= Date.now()) {
    await db.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  return session.admin;
}

export async function deleteSession(db: Db, token: string | undefined): Promise<void> {
  if (!token) return;
  await db.session.deleteMany({ where: { id: hashToken(token) } });
}
