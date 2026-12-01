/** Tanggal ISO `YYYY-MM-DD` (tanpa jam). Bisa dibandingkan secara leksikografis. */
export type IsoDate = string;

const jakartaDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const idLongFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const idShortFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function toUtcDate(iso: IsoDate): Date {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Tanggal tidak valid: ${iso}`);
  return new Date(Date.UTC(y, m - 1, d));
}

/** Tanggal hari ini di zona Asia/Jakarta, format `YYYY-MM-DD`. */
export function todayInJakarta(now: Date = new Date()): IsoDate {
  return jakartaDayFormatter.format(now);
}

/** Selisih hari kalender `to − from` (keduanya `YYYY-MM-DD`). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((toUtcDate(to).getTime() - toUtcDate(from).getTime()) / 86_400_000);
}

/** `'2026-12-31'` → `'31 Desember 2026'`. */
export function formatDateId(iso: IsoDate): string {
  return idLongFormatter.format(toUtcDate(iso));
}

/** `'2026-12-15'` → `'15 Des 2026'`. */
export function formatDateIdShort(iso: IsoDate): string {
  return idShortFormatter.format(toUtcDate(iso));
}
