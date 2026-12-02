/**
 * State navigasi saat membuka halaman detail dari popup "Pendaftaran sedang dibuka",
 * agar tombol Kembali di halaman detail mengarah ke popup itu, bukan ke halaman kategori.
 */
export const FROM_OPEN_PROGRAMS = { from: 'open-programs' } as const;

export function cameFromOpenPrograms(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    (state as { from?: unknown }).from === FROM_OPEN_PROGRAMS.from
  );
}
