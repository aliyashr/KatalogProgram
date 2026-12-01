import type { IsoDate } from './date';
import type { Json } from '../types/database';

export interface TimelineItem {
  label: string;
  date: IsoDate;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isTimelineItem(value: Json): value is { label: string; date: string } {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  const { label, date } = value;
  return (
    typeof label === 'string' &&
    label.trim() !== '' &&
    typeof date === 'string' &&
    ISO_DATE.test(date)
  );
}

/**
 * Kolom `programs.timeline` (jsonb) → daftar `{ label, date }` terurut tanggal.
 * Entri yang bentuknya tidak valid dibuang agar data rusak tidak memecah halaman.
 */
export function parseTimeline(raw: Json): TimelineItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isTimelineItem)
    .map(({ label, date }) => ({ label: label.trim(), date }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** Tahapan sudah tercapai bila tanggalnya hari ini atau sebelumnya (zona Asia/Jakarta). */
export function isReached(item: TimelineItem, today: IsoDate): boolean {
  return item.date <= today;
}
