import type { Program } from '../types/models';

export const TKT_GROUPS = [
  { key: 'fundamental', label: 'Riset Fundamental', start: 1, end: 3 },
  { key: 'terapan', label: 'Riset Terapan', start: 4, end: 6 },
  { key: 'produk', label: 'Pengembangan Produk', start: 7, end: 9 },
] as const;

export const TKT_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

/** Ringkasan tiap kelompok TKT untuk penjelasan di beranda. */
export const TKT_GROUP_SUMMARY: Record<TktGroup['key'], string> = {
  fundamental: 'Menemukan dan membuktikan prinsip dasar serta konsep teknologi.',
  terapan: 'Memvalidasi komponen dan prototipe, dari laboratorium hingga lingkungan yang relevan.',
  produk: 'Menguji sistem utuh di lingkungan sebenarnya hingga terbukti dapat dioperasikan.',
};

/** Arti tiap level TKT, diringkas dari definisi TKT (Permenristekdikti No. 42/2016). */
export const TKT_LEVEL_DESCRIPTION: Record<number, string> = {
  1: 'Prinsip dasar teknologi diteliti dan dilaporkan',
  2: 'Konsep dan aplikasi teknologi dirumuskan',
  3: 'Konsep dibuktikan secara analitis dan eksperimental',
  4: 'Komponen divalidasi di laboratorium',
  5: 'Komponen divalidasi di lingkungan yang relevan',
  6: 'Prototipe didemonstrasikan di lingkungan yang relevan',
  7: 'Prototipe sistem didemonstrasikan di lingkungan sebenarnya',
  8: 'Sistem lengkap dan lolos uji di lingkungan sebenarnya',
  9: 'Sistem terbukti berhasil dalam operasi nyata',
};

export type TktGroup = (typeof TKT_GROUPS)[number];

export type TktInput = Pick<Program, 'tkt_start' | 'tkt_end'>;

export function hasTkt(p: TktInput): p is { tkt_start: number; tkt_end: number } {
  return p.tkt_start !== null && p.tkt_end !== null;
}

/** Apakah level TKT `n` termasuk rentang program. Program tanpa TKT → false. */
export function isInRange(n: number, p: TktInput): boolean {
  return hasTkt(p) && n >= p.tkt_start && n <= p.tkt_end;
}

/** "TKT 3–6" atau "TKT 4". String kosong bila TKT belum diisi (hanya mungkin pada data lama). */
export function getTktLabel(p: TktInput): string {
  if (!hasTkt(p)) return '';
  return p.tkt_start === p.tkt_end ? `TKT ${p.tkt_start}` : `TKT ${p.tkt_start}–${p.tkt_end}`;
}

/** Peran level `n` dalam rentang program: TKT entry (terendah) dan/atau TKT target (tertinggi). */
export function getTktEndpoints(n: number, p: TktInput): { entry: boolean; target: boolean } {
  if (!hasTkt(p)) return { entry: false, target: false };
  return { entry: n === p.tkt_start, target: n === p.tkt_end };
}

/** "TKT entry 1 · TKT target 4" atau "TKT entry & target 4". Kosong bila TKT belum diisi. */
export function getEntryTargetLabel(p: TktInput): string {
  if (!hasTkt(p)) return '';
  return p.tkt_start === p.tkt_end
    ? `TKT entry & target ${p.tkt_start}`
    : `TKT entry ${p.tkt_start} · TKT target ${p.tkt_end}`;
}

/** Grup TKT yang beririsan dengan rentang program, berurutan. */
export function getTktGroups(p: TktInput): TktGroup[] {
  if (!hasTkt(p)) return [];
  return TKT_GROUPS.filter((g) => g.start <= p.tkt_end && g.end >= p.tkt_start);
}

/** "Riset Terapan" atau "Riset Fundamental → Riset Terapan". String kosong bila TKT belum diisi. */
export function getStageLabel(p: TktInput): string {
  const groups = getTktGroups(p);
  const first = groups[0];
  const last = groups[groups.length - 1];
  if (!first || !last) return '';
  return first === last ? first.label : `${first.label} → ${last.label}`;
}
