import type { Program } from './supabase';

export const TKT_GROUPS = [
  { key: 'fundamental', label: 'Riset Fundamental', start: 1, end: 3 },
  { key: 'terapan', label: 'Riset Terapan', start: 4, end: 6 },
  { key: 'produk', label: 'Pengembangan Produk', start: 7, end: 9 },
] as const;

export const TKT_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

export type TktGroup = (typeof TKT_GROUPS)[number];

export type TktInput = Pick<Program, 'tkt_start' | 'tkt_end'>;

export function hasTkt(p: TktInput): p is { tkt_start: number; tkt_end: number } {
  return p.tkt_start !== null && p.tkt_end !== null;
}

/** Kelompok tempat level TKT `n` berada. */
export function getTktGroupKey(n: number): TktGroup['key'] {
  return TKT_GROUPS.find((g) => n >= g.start && n <= g.end)?.key ?? 'fundamental';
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
