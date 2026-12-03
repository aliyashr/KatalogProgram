import { daysBetween, formatDateId, formatDateIdShort, todayInJakarta, type IsoDate } from './date';
import type { Program } from '../types/models';

export type ProgramStatus = 'open' | 'soon' | 'closed';

export type StatusInput = Pick<Program, 'open_date' | 'close_date' | 'is_always_open'> & {
  /** Status yang dipaksa admin; null/undefined = otomatis dari tanggal. */
  status_override?: string | null;
};

const isStatus = (v: unknown): v is ProgramStatus => v === 'open' || v === 'soon' || v === 'closed';

/** Status yang dipaksa admin, atau null bila otomatis. */
export function getStatusOverride(p: StatusInput): ProgramStatus | null {
  return isStatus(p.status_override) ? p.status_override : null;
}

/** Istilah status baku untuk badge. */
export const STATUS_TEXT: Record<ProgramStatus, string> = {
  open: 'Dibuka',
  soon: 'Akan Dibuka',
  closed: 'Ditutup',
};

/** Status dari tanggal saja (zona Asia/Jakarta). Hari H buka dan hari H tutup dihitung Dibuka. */
export function getDateStatus(p: StatusInput, today: IsoDate = todayInJakarta()): ProgramStatus {
  if (p.is_always_open) return 'open';
  if (p.open_date === null) return 'soon';
  if (today < p.open_date) return 'soon';
  if (p.close_date !== null && today > p.close_date) return 'closed';
  return 'open';
}

/** Status pendaftaran: pilihan admin bila diisi, selain itu dihitung dari tanggal. */
export function getProgramStatus(p: StatusInput, today: IsoDate = todayInJakarta()): ProgramStatus {
  return getStatusOverride(p) ?? getDateStatus(p, today);
}

export function getStatusLabel(p: StatusInput, today: IsoDate = todayInJakarta()): string {
  const status = getProgramStatus(p, today);
  // Status dipaksa admin dan berbeda dari tanggal: tanggal tidak relevan, pakai label polos.
  if (status !== getDateStatus(p, today)) return STATUS_TEXT[status];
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
  if (getProgramStatus(p, today) !== 'open') return null;
  const days = daysBetween(today, p.close_date);
  return days < 0 ? null : days;
}

/** "Hari terakhir", "1 hari lagi", "12 hari lagi". */
export function formatDaysLeft(days: number): string {
  return days <= 0 ? 'Hari terakhir' : `${days} hari lagi`;
}
