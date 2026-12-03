import { z } from 'zod';
import type { Program } from '../../types/models';
import { assignScopeSlugs, parseSchemes, type Scheme } from '../../lib/schemes';
import { parseTimeline } from '../../lib/timeline';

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

const optionalDate = z
  .string()
  .refine((v) => v === '' || isValidIsoDate(v), 'Tanggal tidak valid.');

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => v === '' || isHttpUrl(v), 'Masukkan URL lengkap yang diawali https://');

/** Path file Panduan hasil unggahan ke server (sama dengan GUIDE_PATH_PATTERN di server). */
const UPLOADED_GUIDE = /^\/uploads\/guides\/[a-z0-9-]+\/[a-z0-9-]+\.pdf$/;

const optionalGuideUrl = z
  .string()
  .trim()
  .refine(
    (v) => v === '' || isHttpUrl(v) || UPLOADED_GUIDE.test(v),
    'Unggah PDF atau masukkan URL lengkap yang diawali https://',
  );

/**
 * Nilai form admin. Semua field disimpan sebagai string/boolean (sesuai input HTML)
 * dan baru dikonversi ke tipe kolom DB oleh `toProgramPayload`.
 */
export const programFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Judul wajib diisi.').max(200, 'Judul maksimal 200 karakter.'),
    category_id: z.string().regex(/^\d+$/, 'Pilih kategori.'),
    summary: z.string(),
    about: z.string(),
    unit: z.string(),
    funding_source: z.string(),
    duration: z.string(),
    channel: z.string(),
    tkt_start: z.string().regex(/^[1-9]$/, 'Pilih TKT awal.'),
    tkt_end: z.string().regex(/^[1-9]$/, 'Pilih TKT akhir.'),
    is_always_open: z.boolean(),
    /** '' = otomatis dari tanggal. */
    status_override: z.enum(['', 'open', 'soon', 'closed']),
    open_date: optionalDate,
    close_date: optionalDate,
    /** Satu butir per baris (textarea); dipecah jadi array saat disimpan. */
    goals: z.string(),
    requirements: z.string(),
    outputs: z.string(),
    timeline: z.array(
      z.object({
        label: z.string().trim().min(1, 'Nama tahapan wajib diisi.'),
        date: z.string().refine(isValidIsoDate, 'Tanggal wajib diisi.'),
      }),
    ),
    schemes: z.array(
      z
        .object({
          name: z.string().trim().min(1, 'Nama skema wajib diisi.'),
          tkt_start: z.string().regex(/^[1-9]?$/),
          tkt_end: z.string().regex(/^[1-9]?$/),
          scopes: z.array(
            z.object({
              /** Kosong untuk ruang lingkup baru; dibuat dari nama saat disimpan. */
              slug: z.string(),
              name: z.string().trim().min(1, 'Nama ruang lingkup wajib diisi.'),
              description: z.string(),
              outputs: z.string(),
              requirements: z.string(),
            }),
          ),
        })
        .superRefine((s, ctx) => {
          if ((s.tkt_start === '') !== (s.tkt_end === '')) {
            ctx.addIssue({
              code: 'custom',
              path: [s.tkt_start === '' ? 'tkt_start' : 'tkt_end'],
              message: 'Isi TKT awal dan akhir, atau kosongkan keduanya.',
            });
          } else if (s.tkt_start !== '' && Number(s.tkt_start) > Number(s.tkt_end)) {
            ctx.addIssue({
              code: 'custom',
              path: ['tkt_end'],
              message: 'TKT akhir tidak boleh lebih kecil dari TKT awal.',
            });
          }
        }),
    ),
    apply_url: optionalUrl,
    guide_url: optionalGuideUrl,
    is_published: z.boolean(),
    sort_order: z.string().regex(/^-?\d+$/, 'Urutan harus bilangan bulat.'),
  })
  .superRefine((v, ctx) => {
    // Setiap program wajib punya rentang TKT (tidak ada opsi "Lintas TKT").
    if (v.tkt_start !== '' && v.tkt_end !== '' && Number(v.tkt_start) > Number(v.tkt_end)) {
      ctx.addIssue({
        code: 'custom',
        path: ['tkt_end'],
        message: 'TKT akhir tidak boleh lebih kecil dari TKT awal.',
      });
    }
    if (!v.is_always_open) {
      if (v.close_date !== '' && v.open_date === '') {
        ctx.addIssue({
          code: 'custom',
          path: ['open_date'],
          message: 'Isi tanggal buka bila tanggal tutup sudah ditentukan.',
        });
      }
      if (v.open_date !== '' && v.close_date !== '' && v.close_date < v.open_date) {
        ctx.addIssue({
          code: 'custom',
          path: ['close_date'],
          message: 'Tanggal tutup tidak boleh sebelum tanggal buka.',
        });
      }
    }
  });

export type ProgramFormValues = z.infer<typeof programFormSchema>;
export type ListFieldName = 'goals' | 'requirements' | 'outputs';
export type SchemeFormValues = ProgramFormValues['schemes'][number];
export type ScopeFormValues = SchemeFormValues['scopes'][number];

/** Kolom yang ditulis form (tanpa slug & kolom yang diisi database). */
export type ProgramPayload = Omit<
  Program,
  // org & funding_detail tidak lagi dikelola form; nilai lama di DB dibiarkan.
  'id' | 'slug' | 'created_at' | 'updated_at' | 'timeline' | 'org' | 'funding_detail' | 'schemes'
> & {
  timeline: { label: string; date: string }[];
  schemes: Scheme[];
};

export const EMPTY_PROGRAM_FORM: ProgramFormValues = {
  title: '',
  category_id: '',
  summary: '',
  about: '',
  unit: '',
  funding_source: '',
  duration: '',
  channel: '',
  tkt_start: '',
  tkt_end: '',
  is_always_open: false,
  status_override: '',
  open_date: '',
  close_date: '',
  goals: '',
  requirements: '',
  outputs: '',
  timeline: [],
  schemes: [],
  apply_url: '',
  guide_url: '',
  is_published: false,
  sort_order: '0',
};

const toLines = (list: string[]) => list.join('\n');

/** Baris DB → nilai form. */
export function toFormValues(p: Program): ProgramFormValues {
  return {
    title: p.title,
    category_id: String(p.category_id),
    summary: p.summary ?? '',
    about: p.about ?? '',
    unit: p.unit ?? '',
    funding_source: p.funding_source ?? '',
    duration: p.duration ?? '',
    channel: p.channel ?? '',
    tkt_start: p.tkt_start === null ? '' : String(p.tkt_start),
    tkt_end: p.tkt_end === null ? '' : String(p.tkt_end),
    is_always_open: p.is_always_open,
    status_override:
      p.status_override === 'open' || p.status_override === 'soon' || p.status_override === 'closed'
        ? p.status_override
        : '',
    open_date: p.open_date ?? '',
    close_date: p.close_date ?? '',
    goals: toLines(p.goals),
    requirements: toLines(p.requirements),
    outputs: toLines(p.outputs),
    timeline: parseTimeline(p.timeline),
    schemes: parseSchemes(p.schemes).map((s) => ({
      name: s.name,
      tkt_start: s.tkt_start === null ? '' : String(s.tkt_start),
      tkt_end: s.tkt_end === null ? '' : String(s.tkt_end),
      scopes: s.scopes.map((x) => ({
        slug: x.slug,
        name: x.name,
        description: x.description,
        outputs: toLines(x.outputs),
        requirements: toLines(x.requirements),
      })),
    })),
    apply_url: p.apply_url ?? '',
    guide_url: p.guide_url ?? '',
    is_published: p.is_published,
    sort_order: String(p.sort_order),
  };
}

const text = (v: string): string | null => v.trim() || null;
/**
 * Textarea → array: satu butir per baris. Baris kosong dibuang, dan penanda daftar yang ikut
 * tertempel ("- ", "• ", "* ", "1. ", "1) ") dihapus agar tidak dobel dengan bullet tampilan.
 */
export const list = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:[-•*]|\d+[.)])\s+/, '')
        .trim(),
    )
    .filter(Boolean);
const level = (v: string): number | null => (/^[1-9]$/.test(v) ? Number(v) : null);

/** Skema di form → kolom `schemes`. Ruang lingkup baru mendapat slug unik dari namanya. */
function toSchemes(schemes: ProgramFormValues['schemes']): Scheme[] {
  const trimmed = schemes.map((s) => ({
    ...s,
    scopes: s.scopes.map((x) => ({ ...x, name: x.name.trim(), slug: x.slug.trim() })),
  }));
  const slugs = assignScopeSlugs(trimmed);
  return trimmed.map((s, i) => {
    const start = level(s.tkt_start);
    const end = level(s.tkt_end);
    const tktOk = start !== null && end !== null && start <= end;
    return {
      name: s.name.trim(),
      tkt_start: tktOk ? start : null,
      tkt_end: tktOk ? end : null,
      scopes: s.scopes.map((x, j) => ({
        slug: slugs[i]?.[j] ?? '',
        name: x.name.trim(),
        description: x.description.trim(),
        outputs: list(x.outputs),
        requirements: list(x.requirements),
      })),
    };
  });
}

/**
 * Nilai form → kolom DB. Teks kosong → NULL, butir daftar kosong dibuang,
 * "sepanjang tahun" → tanggal NULL.
 * Toleran terhadap nilai yang belum valid agar bisa dipakai untuk pratinjau.
 */
export function toProgramPayload(v: ProgramFormValues): ProgramPayload {
  const tktStart = level(v.tkt_start);
  const tktEnd = level(v.tkt_end);
  const bothTkt = tktStart !== null && tktEnd !== null;
  return {
    title: v.title.trim(),
    category_id: Number(v.category_id),
    summary: text(v.summary),
    about: text(v.about),
    unit: text(v.unit),
    funding_source: text(v.funding_source),
    duration: text(v.duration),
    channel: text(v.channel),
    tkt_start: bothTkt ? tktStart : null,
    tkt_end: bothTkt ? tktEnd : null,
    is_always_open: v.is_always_open,
    status_override: v.status_override || null,
    open_date: v.is_always_open ? null : v.open_date || null,
    close_date: v.is_always_open ? null : v.close_date || null,
    goals: list(v.goals),
    requirements: list(v.requirements),
    outputs: list(v.outputs),
    timeline: v.timeline
      .map((t) => ({ label: t.label.trim(), date: t.date }))
      .filter((t) => t.label && t.date)
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)),
    schemes: toSchemes(v.schemes),
    apply_url: text(v.apply_url),
    guide_url: text(v.guide_url),
    is_published: v.is_published,
    sort_order: Number.parseInt(v.sort_order, 10) || 0,
  };
}
