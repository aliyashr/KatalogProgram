import type { CSSProperties } from 'react';

/**
 * Jeda animasi bertingkat untuk butir ke-`index` (maks. 8 langkah agar tidak terlalu lama).
 * `startMs` menunda seluruh rangkaian, mis. agar kartu muncul setelah judul.
 */
export function stagger(index: number, stepMs = 120, startMs = 0): CSSProperties {
  return { animationDelay: `${startMs + Math.min(index, 8) * stepMs}ms` };
}
