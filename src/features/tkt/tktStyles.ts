import type { TktGroup } from '../../lib/tkt';

/** Warna sel tidak aktif per kelompok TKT. */
export const TKT_INACTIVE_CLASS: Record<TktGroup['key'], string> = {
  fundamental: 'bg-tkt-fundamental text-navy-500',
  terapan: 'bg-tkt-terapan text-status-soon',
  produk: 'bg-tkt-produk text-navy-500',
};

/**
 * Kolom peta TKT (desktop): kiri nama program, kanan 9 kolom TKT.
 * Dipakai bersama oleh TktHeader dan ProgramRow agar angka header dan pill sejajar presisi.
 */
export const TKT_MAP_COLUMNS =
  'md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-x-6 lg:gap-x-8';

/** Grid 9 kolom TKT — gap identik di header dan baris. */
export const TKT_NINE_COLUMNS = 'grid grid-cols-9 gap-1.5 lg:gap-3';
