import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { slugify } from '../../src/lib/slug';
import { HttpError } from '../errors';

/** Sama dengan batas di form admin (GUIDE_MAX_BYTES di src/features/admin/api.ts). */
export const GUIDE_MAX_BYTES = 10 * 1024 * 1024;
export const GUIDES_SUBDIR = 'guides';

const isPdf = (buf: Buffer): boolean => buf.subarray(0, 5).toString('latin1') === '%PDF-';

/**
 * Unggah PDF Panduan. File disimpan di `<UPLOAD_DIR>/guides/<slug>/<waktu>-<nama>.pdf`
 * dan disajikan di `/uploads/guides/...`. Nama file selalu dibuat server (slugify), jadi
 * tidak ada path dari klien yang dipakai mentah.
 */
export function guideRoutes(uploadDir: string): Router {
  const r = Router();
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: GUIDE_MAX_BYTES, files: 1, fields: 5 },
  });

  r.post('/guides', (req, res, next) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        next(new HttpError(413, 'Ukuran file maksimal 10 MB.'));
        return;
      }
      if (err) {
        next(new HttpError(400, 'Unggahan tidak valid.'));
        return;
      }
      next();
    });
  });

  r.post('/guides', async (req, res) => {
    const file = req.file;
    if (!file) throw new HttpError(400, 'Pilih file PDF.');
    if (!isPdf(file.buffer)) throw new HttpError(400, 'File harus berformat PDF.');

    const body = req.body as Record<string, unknown>;
    const folder = slugify(typeof body.slug === 'string' ? body.slug : '') || 'tanpa-slug';
    const base = slugify(file.originalname.replace(/\.pdf$/i, '')) || 'panduan';
    const name = `${Date.now()}-${base}.pdf`;

    const dir = path.join(uploadDir, GUIDES_SUBDIR, folder);
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), file.buffer, { flag: 'wx' });

    res.status(201).json({ url: `/uploads/${GUIDES_SUBDIR}/${folder}/${name}` });
  });

  return r;
}
