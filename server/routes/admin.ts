import { Router } from 'express';
import { z } from 'zod';
import { pickFreeSlug, slugify } from '../../src/lib/slug';
import type { Db } from '../db';
import { isUniqueViolation, notFound, prismaCode } from '../errors';
import { programPayloadSchema, type ProgramInput } from '../programPayload';
import { parseIsoDate, toProgramDto } from '../serialize';

const NO_ROWS = 'Program tidak ditemukan. Mungkin sudah dihapus.';
const idParam = z.string().uuid('ID program tidak valid.');

/** Payload tervalidasi → data kolom Prisma. */
function toData(input: ProgramInput) {
  return {
    ...input,
    open_date: parseIsoDate(input.open_date),
    close_date: parseIsoDate(input.close_date),
  };
}

/** Slug unik untuk program baru, dibuat dari judul (`judul`, `judul-2`, …). */
async function freeSlug(db: Db, title: string): Promise<string> {
  const base = slugify(title) || 'program';
  const rows = await db.program.findMany({
    where: { slug: { startsWith: base } },
    select: { slug: true },
  });
  return pickFreeSlug(
    base,
    rows.map((r) => r.slug),
  );
}

/** Semua rute di sini sudah melewati `requireAdmin` (lihat app.ts). */
export function adminRoutes(db: Db): Router {
  const r = Router();

  r.get('/programs', async (_req, res) => {
    const rows = await db.program.findMany({ orderBy: { updated_at: 'desc' } });
    res.json(rows.map(toProgramDto));
  });

  r.get('/programs/:id', async (req, res) => {
    const row = await db.program.findUnique({ where: { id: idParam.parse(req.params.id) } });
    if (!row) throw notFound(NO_ROWS);
    res.json(toProgramDto(row));
  });

  r.post('/programs', async (req, res) => {
    const data = toData(programPayloadSchema.parse(req.body));
    // Slug dibuat sekali dari judul dan tidak berubah saat judul diedit (tautan lama tetap berlaku).
    // Bila dua admin menyimpan judul sama bersamaan, coba lagi dengan slug berikutnya.
    for (let attempt = 0; ; attempt++) {
      const slug = await freeSlug(db, data.title);
      try {
        const row = await db.program.create({ data: { ...data, slug } });
        res.status(201).json(toProgramDto(row));
        return;
      } catch (err) {
        if (!isUniqueViolation(err) || attempt >= 4) throw err;
      }
    }
  });

  r.patch('/programs/:id', async (req, res) => {
    const id = idParam.parse(req.params.id);
    const data = toData(programPayloadSchema.parse(req.body));
    try {
      const row = await db.program.update({ where: { id }, data });
      res.json(toProgramDto(row));
    } catch (err) {
      if (prismaCode(err) === 'P2025') throw notFound(NO_ROWS);
      throw err;
    }
  });

  r.delete('/programs/:id', async (req, res) => {
    const { count } = await db.program.deleteMany({ where: { id: idParam.parse(req.params.id) } });
    if (count === 0) throw notFound(NO_ROWS);
    res.status(204).end();
  });

  return r;
}
