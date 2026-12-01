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

/** Tanggal hari ini di zona Asia/Jakarta, format `YYYY-MM-DD`. */
export function todayInJakarta(now: Date = new Date()): IsoDate {
  return jakartaDayFormatter.format(now);
}

/** `'2026-12-31'` → `'31 Desember 2026'`. */
export function formatDateId(iso: IsoDate): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) throw new Error(`Tanggal tidak valid: ${iso}`);
  return idLongFormatter.format(new Date(Date.UTC(y, m - 1, d)));
}
