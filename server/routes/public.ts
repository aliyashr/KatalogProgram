import { Router } from 'express';
import { z } from 'zod';
import type { Db } from '../db';
import { notFound } from '../errors';
import { toCategoryDto, toProgramDto } from '../serialize';

/**
 * Hanya program yang terbit DAN sudah punya rentang TKT yang tampil di publik.
 * Data lama yang TKT-nya belum diisi disembunyikan sampai dilengkapi lewat admin.
 */
const PUBLIC_PROGRAM = { is_published: true, tkt_start: { not: null } } as const;

const slugParam = z.string().max(200);

export function publicRoutes(db: Db): Router {
  const r = Router();

  r.get('/categories', async (_req, res) => {
    const rows = await db.category.findMany({ orderBy: { sort_order: 'asc' } });
    res.json(rows.map(toCategoryDto));
  });

  r.get('/categories/:slug', async (req, res) => {
    const row = await db.category.findUnique({ where: { slug: slugParam.parse(req.params.slug) } });
    if (!row) throw notFound('Kategori tidak ditemukan.');
    res.json(toCategoryDto(row));
  });

  r.get('/programs', async (req, res) => {
    const category = z.string().max(200).optional().parse(req.query.category);
    const rows = await db.program.findMany({
      where: { ...PUBLIC_PROGRAM, ...(category ? { category: { slug: category } } : {}) },
      orderBy: { sort_order: 'asc' },
    });
    res.json(rows.map(toProgramDto));
  });

  r.get('/programs/:slug', async (req, res) => {
    const row = await db.program.findFirst({
      where: { ...PUBLIC_PROGRAM, slug: slugParam.parse(req.params.slug) },
    });
    if (!row) throw notFound('Program tidak ditemukan.');
    res.json(toProgramDto(row));
  });

  return r;
}
