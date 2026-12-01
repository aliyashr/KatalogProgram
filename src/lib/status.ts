import { daysBetween, formatDateId, formatDateIdShort, todayInJakarta, type IsoDate } from './date';
import type { Program } from './supabase';

export type ProgramStatus = 'open' | 'soon' | 'closed';

export type StatusInput = Pick<Program, 'open_date' | 'close_date' | 'is_always_open'>;

/** Istilah status baku untuk badge. */
export const STATUS_TEXT: Record<ProgramStatus, string> = {
  open: 'Dibuka',
  soon: 'Akan Dibuka',
  closed: 'Ditutup',
};

/**
 * Status pendaftaran dihitung dari tanggal (zona Asia/Jakarta).
 * Hari H buka dan hari H tutup sama-sama dihitung Dibuka.
 */
export function getProgramStatus(p: StatusInput, today: IsoDate = todayInJakarta()): ProgramStatus {
  if (p.is_always_open) return 'open';
  if (p.open_date === null) return 'soon';
  if (today < p.open_date) return 'soon';
  if (p.close_date !== null && today > p.close_date) return 'closed';
  return 'open';
}

export function getStatusLabel(p: StatusInput, today: IsoDate = todayInJakarta()): string {
  const status = getProgramStatus(p, today);
  switch (status) {
    case 'open':
      if (p.is_always_open) return 'Dibuka sepanjang tahun';
      return p.close_date ? `Dibuka s.d. ${formatDateId(p.close_date)}` : 'Dibuka';
    case 'soon':
      return p.open_date ? `Akan dibuka ${formatDateId(p.open_date)}` : 'Akan dibuka';
    case 'closed':
      return 'Ditutup';
  }
}

/** Label penutupan ringkas untuk daftar program yang sedang dibuka. */
export function getClosingLabel(p: StatusInput): string {
  if (p.is_always_open) return 'Sepanjang tahun';
  return p.close_date
    ? `Ditutup ${formatDateIdShort(p.close_date)}`
    : 'Tanggal tutup belum diumumkan';
}

/** Sisa hari sampai penutupan (0 = hari terakhir). null bila sepanjang tahun / tanpa tanggal tutup. */
export function getDaysUntilClose(
  p: StatusInput,
  today: IsoDate = todayInJakarta(),
): number | null {
  if (p.is_always_open || !p.close_date) return null;
  return daysBetween(today, p.close_date);
}

/** "Hari terakhir", "1 hari lagi", "12 hari lagi". */
export function formatDaysLeft(days: number): string {
  return days <= 0 ? 'Hari terakhir' : `${days} hari lagi`;
}
