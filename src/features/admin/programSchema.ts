import { z } from 'zod';
import type { Program } from '../../lib/supabase';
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
    apply_url: optionalUrl,
    guide_url: optionalUrl,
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

/** Kolom yang ditulis form (tanpa slug & kolom yang diisi database). */
export type ProgramPayload = Omit<
  Program,
  // org & funding_detail tidak lagi dikelola form; nilai lama di DB dibiarkan.
  'id' | 'slug' | 'created_at' | 'updated_at' | 'timeline' | 'org' | 'funding_detail'
> & {
  timeline: { label: string; date: string }[];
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
    apply_url: text(v.apply_url),
    guide_url: text(v.guide_url),
    is_published: v.is_published,
    sort_order: Number.parseInt(v.sort_order, 10) || 0,
  };
}
