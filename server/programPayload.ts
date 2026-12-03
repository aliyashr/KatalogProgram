import { z } from 'zod';
import { assignScopeSlugs } from '../src/lib/schemes';
import { SLUG_PATTERN } from '../src/lib/slug';

/**
 * Validasi payload program dari form admin (bentuk `ProgramPayload` di
 * src/features/admin/programSchema.ts). Server tidak mempercayai validasi di browser:
 * aturan domain (TKT wajib 1–9, tanggal, URL) ditegakkan di sini dan di CHECK constraint DB.
 */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Path file Panduan hasil unggahan ke server ini (lihat server/routes/guides.ts). */
export const GUIDE_PATH_PATTERN = /^\/uploads\/guides\/[a-z0-9-]+\/[a-z0-9-]+\.pdf$/;

const MAX_TEXT = 20_000;

const isoDate = z.string().refine(isValidIsoDate, 'Tanggal tidak valid.');
const nullableText = z
  .string()
  .max(MAX_TEXT)
  .nullable()
  .transform((v) => v?.trim() || null);
const textList = z.array(z.string().trim().min(1).max(MAX_TEXT)).max(200);
const tkt = z.number().int().min(1).max(9);
const httpUrl = z.string().trim().max(2000).refine(isHttpUrl, 'URL harus diawali http(s)://');

const scopeSchema = z.object({
  /** Kosong untuk ruang lingkup baru; diisi server dari nama. */
  slug: z
    .string()
    .trim()
    .refine((v) => v === '' || SLUG_PATTERN.test(v), 'Slug ruang lingkup tidak valid.'),
  name: z.string().trim().min(1).max(500),
  description: z.string().trim().max(MAX_TEXT),
  outputs: textList,
  requirements: textList,
});

const schemeSchema = z
  .object({
    name: z.string().trim().min(1).max(500),
    tkt_start: tkt.nullable(),
    tkt_end: tkt.nullable(),
    scopes: z.array(scopeSchema).max(100),
  })
  .refine(
    (s) =>
      (s.tkt_start === null) === (s.tkt_end === null) &&
      (s.tkt_start === null || s.tkt_end === null || s.tkt_start <= s.tkt_end),
    { message: 'TKT skema tidak valid.', path: ['tkt_end'] },
  );

export const programPayloadSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul wajib diisi.').max(200),
    category_id: z.number().int().positive(),
    summary: nullableText,
    about: nullableText,
    unit: nullableText,
    funding_source: nullableText,
    duration: nullableText,
    channel: nullableText,
    // Setiap program wajib punya rentang TKT (tidak ada "Lintas TKT").
    tkt_start: tkt,
    tkt_end: tkt,
    is_always_open: z.boolean(),
    status_override: z.enum(['open', 'soon', 'closed']).nullable(),
    open_date: isoDate.nullable(),
    close_date: isoDate.nullable(),
    goals: textList,
    requirements: textList,
    outputs: textList,
    timeline: z
      .array(z.object({ label: z.string().trim().min(1).max(500), date: isoDate }))
      .max(100),
    schemes: z.array(schemeSchema).max(50),
    apply_url: httpUrl.nullable(),
    guide_url: z
      .string()
      .trim()
      .max(2000)
      .refine(
        (v) => isHttpUrl(v) || GUIDE_PATH_PATTERN.test(v),
        'URL panduan harus diawali http(s):// atau berupa file unggahan.',
      )
      .nullable(),
    is_published: z.boolean(),
    sort_order: z.number().int().min(-1_000_000).max(1_000_000),
  })
  .strict()
  .superRefine((v, ctx) => {
    if (v.tkt_start > v.tkt_end) {
      ctx.addIssue({
        code: 'custom',
        path: ['tkt_end'],
        message: 'TKT akhir tidak boleh lebih kecil dari TKT awal.',
      });
    }
    if (v.open_date && v.close_date && v.close_date < v.open_date) {
      ctx.addIssue({
        code: 'custom',
        path: ['close_date'],
        message: 'Tanggal tutup tidak boleh sebelum tanggal buka.',
      });
    }
    const slugs = v.schemes.flatMap((s) => s.scopes.map((x) => x.slug)).filter(Boolean);
    if (new Set(slugs).size !== slugs.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['schemes'],
        message: 'Slug ruang lingkup tidak boleh dobel dalam satu program.',
      });
    }
  })
  .transform((v) => {
    // Sama dengan perilaku form: program "sepanjang tahun" tidak punya tanggal buka/tutup.
    const dates = v.is_always_open ? { open_date: null, close_date: null } : {};
    const slugs = assignScopeSlugs(v.schemes);
    const schemes = v.schemes.map((s, i) => ({
      ...s,
      scopes: s.scopes.map((x, j) => ({ ...x, slug: slugs[i]?.[j] ?? x.slug })),
    }));
    return { ...v, ...dates, schemes };
  });

export type ProgramInput = z.output<typeof programPayloadSchema>;
