import type { ErrorRequestHandler } from 'express';
import { z } from 'zod';

/** Error yang pesannya aman ditampilkan ke pengguna (bahasa Indonesia). */
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

export const notFound = (message = 'Data tidak ditemukan.') => new HttpError(404, message);

function pgCode(err: unknown): string | undefined {
  // Error Postgres bisa datang langsung dari driver `pg` atau dibungkus Prisma (adapter).
  let cur: unknown = err;
  for (let i = 0; i < 5 && cur && typeof cur === 'object'; i++) {
    const rec = cur as Record<string, unknown>;
    if (typeof rec.code === 'string' && /^[0-9A-Z]{5}$/.test(rec.code)) return rec.code;
    const meta = rec.meta as Record<string, unknown> | undefined;
    const driver = meta?.driverAdapterError as Record<string, unknown> | undefined;
    const cause = driver?.cause as Record<string, unknown> | undefined;
    if (typeof cause?.originalCode === 'string') return cause.originalCode;
    cur = rec.cause;
  }
  return undefined;
}

/** Kode Prisma (P2002, P2025, …) bila ada. */
export function prismaCode(err: unknown): string | undefined {
  if (err && typeof err === 'object' && 'code' in err) {
    const code = (err as { code: unknown }).code;
    if (typeof code === 'string' && code.startsWith('P')) return code;
  }
  return undefined;
}

export function isUniqueViolation(err: unknown): boolean {
  return prismaCode(err) === 'P2002' || pgCode(err) === '23505';
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  if (err instanceof z.ZodError) {
    const first = err.issues[0];
    const where = first?.path.length ? ` (${first.path.join('.')})` : '';
    res.status(400).json({ error: `Data tidak valid${where}: ${first?.message ?? ''}`.trim() });
    return;
  }
  // Error 4xx dari middleware Express (body-parser: JSON rusak/terlalu besar; static: file tidak ada).
  const status = (err as { status?: unknown }).status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    const messages: Record<number, string> = {
      404: 'File tidak ditemukan.',
      413: 'Data terlalu besar.',
    };
    res.status(status).json({ error: messages[status] ?? 'Format data tidak valid.' });
    return;
  }
  const code = pgCode(err);
  if (code === '23514' || code === '23503' || prismaCode(err) === 'P2003') {
    // CHECK constraint / foreign key: payload lolos zod tapi ditolak database.
    res.status(400).json({ error: 'Data ditolak database: isian tidak memenuhi aturan.' });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan di server. Coba lagi beberapa saat.' });
};
