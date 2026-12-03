import { getTktEndpoints, isInRange, type TktInput } from '../../lib/tkt';

/** Warna sel TKT di luar rentang program: abu netral, sama untuk semua kelompok. */
export const TKT_INACTIVE_CLASS = 'bg-neutral-100 text-navy-500';

export type TktTone = 'entry' | 'mid' | 'target';

/**
 * Peran TKT `n` dalam rentang program: target (TKT akhir, juga bila entry = target), entry
 * (TKT awal), atau mid (di antaranya). `null` bila di luar rentang.
 */
export function getTktTone(n: number, p: TktInput): TktTone | null {
  if (!isInRange(n, p)) return null;
  const { entry, target } = getTktEndpoints(n, p);
  return target ? 'target' : entry ? 'entry' : 'mid';
}

/** Warna per peran: entry hijau tua lembut, antara hijau muda lembut, target navy. */
export const TKT_TONE_CLASS: Record<TktTone, string> = {
  entry: 'bg-tkt-entry text-white',
  mid: 'bg-tkt-mid text-tkt-mid-ink',
  target: 'bg-navy-900 text-white',
};

/** Kelas warna sel skala TKT bernomor. */
export function tktCellClass(n: number, p: TktInput): string {
  const tone = getTktTone(n, p);
  return tone ? TKT_TONE_CLASS[tone] : TKT_INACTIVE_CLASS;
}
